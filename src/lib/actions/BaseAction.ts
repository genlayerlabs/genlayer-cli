import {ConfigFileManager} from "../../lib/config/ConfigFileManager";
import {KeychainManager} from "../../lib/config/KeychainManager";
import ora, {Ora} from "ora";
import chalk from "chalk";
import inquirer from "inquirer";
import { inspect } from "util";
import {createClient, createAccount} from "genlayer-js";
import {
  localnet,
  studioDevnet,
  studionet,
  testnetBradbury,
  testnetClarke,
} from "genlayer-js/chains";
import type {GenLayerClient, GenLayerChain, Hash, Address, Account} from "genlayer-js/types";
import {
  applyCustomNetworkProfile,
  CUSTOM_NETWORKS_CONFIG_KEY,
  normalizeCustomNetworks,
  type CustomNetworksConfig,
} from "../networks/customNetworks";
import {type BrowserSession, type WalletMode} from "../wallet/browserSend";
import {resolveBrowserWalletSession, type SessionFallback} from "../wallet/sessionResolver";
import {descriptorPath, readDescriptor, isPidAlive} from "../wallet/sessionDescriptor";
import {WalletSessionClient} from "../wallet/sessionClient";
import {JsonRpcClient} from "../clients/jsonRpcClient";

// Built-in networks - always resolve fresh from genlayer-js
export const BUILT_IN_NETWORKS: Record<string, GenLayerChain> = {
  "localnet": localnet,
  "studionet": studionet,
  "studio-dev": studioDevnet,
  "testnet-bradbury": testnetBradbury,
  "testnet-clarke": testnetClarke,
};

const RETIRED_NETWORKS = [{alias: "testnet-asimov", name: "Genlayer Asimov Testnet"}];
const LIVE_TESTNETS = "testnet-bradbury or testnet-clarke";

function findRetiredNetwork(aliasOrName: string) {
  return RETIRED_NETWORKS.find(({alias, name}) => aliasOrName === alias || aliasOrName === name);
}

export function retiredNetworkMessage(aliasOrName: string): string | undefined {
  const network = findRetiredNetwork(aliasOrName);
  return network && `${network.name} (${network.alias}) is retired; use ${LIVE_TESTNETS} instead`;
}

function assertNotRetired(aliasOrName: string): void {
  const retired = retiredNetworkMessage(aliasOrName);
  if (retired) {
    throw new Error(retired);
  }
}

/**
 * Resolves a stored network config to a fresh chain object.
 * Handles both new format (alias string) and old format (JSON object) for backwards compat.
 */
export function resolveNetwork(stored: string | undefined, customNetworks?: CustomNetworksConfig): GenLayerChain {
  if (!stored) return localnet;

  // Try as alias first (new format)
  if (BUILT_IN_NETWORKS[stored]) {
    return BUILT_IN_NETWORKS[stored];
  }

  const customNetwork = customNetworks?.[stored];
  if (customNetwork) {
    if (findRetiredNetwork(customNetwork.base)) {
      throw new Error(
        `Custom network ${stored} is based on ${customNetwork.base}, which is retired; ` +
          `recreate it on ${LIVE_TESTNETS}, or remove it with \`genlayer network remove ${stored}\``,
      );
    }
    const baseNetwork = BUILT_IN_NETWORKS[customNetwork.base];
    if (!baseNetwork) {
      throw new Error(`Custom network ${stored} references unknown base network: ${customNetwork.base}`);
    }
    // A custom network's display name is the alias the user chose
    // (`network add <alias>`) — not the base chain's name. Otherwise a "clarke"
    // network shows up as "Genlayer Bradbury Testnet" everywhere (wizard picker,
    // network info, prompts), which is confusing.
    return {...applyCustomNetworkProfile(baseNetwork, customNetwork), name: stored};
  }

  assertNotRetired(stored);

  // Backwards compat: try parsing as JSON (old format)
  let parsed: any;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error(`Unknown network: ${stored}`);
  }
  if (parsed === null || typeof parsed !== "object") {
    throw new Error(`Unknown network: ${stored}`);
  }
  assertNotRetired(parsed.name);
  // If it has a known name, use fresh version instead
  const alias = Object.entries(BUILT_IN_NETWORKS)
    .find(([_, chain]) => chain.name === parsed.name)?.[0];
  if (alias) {
    return BUILT_IN_NETWORKS[alias];
  }
  // Custom network - use as-is
  return parsed;
}

type ChainIdRequester = Pick<JsonRpcClient, "request">;

/**
 * Studio instances can choose their chain id at startup. Resolve it from the
 * selected RPC before constructing a signer so --rpc never signs with the
 * static SDK default for a different Studio instance.
 */
export async function resolveRpcChain(
  chain: GenLayerChain,
  rpcUrl: string,
  requester: ChainIdRequester = new JsonRpcClient(rpcUrl),
): Promise<GenLayerChain> {
  if (!chain.isStudio) return chain;

  let rawChainId: unknown;
  try {
    const response = await requester.request({method: "eth_chainId", params: []});
    rawChainId = response?.result ?? response;
  } catch (error) {
    throw new Error(
      `Unable to read the Studio chain id from ${rpcUrl}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  let chainId: bigint;
  try {
    chainId = BigInt(rawChainId as string | number | bigint);
  } catch {
    throw new Error(`Studio RPC ${rpcUrl} returned an invalid eth_chainId: ${String(rawChainId)}`);
  }
  if (chainId <= 0n || chainId > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error(`Studio RPC ${rpcUrl} returned an unsupported eth_chainId: ${String(rawChainId)}`);
  }

  const id = Number(chainId);
  return id === chain.id ? chain : {...chain, id};
}
import { ethers } from "ethers";
import { writeFileSync, existsSync, readFileSync } from "fs";

export class BaseAction extends ConfigFileManager {
  private static readonly DEFAULT_ACCOUNT_NAME = "default";
  private static readonly MAX_PASSWORD_ATTEMPTS = 3;
  protected static readonly MIN_PASSWORD_LENGTH = 8;

  private spinner: Ora;
  private _genlayerClient: GenLayerClient<GenLayerChain> | null = null;
  protected keychainManager: KeychainManager;
  protected accountOverride: string | null = null;
  protected walletModeOverride: WalletMode | null = null;
  protected browserSession: BrowserSession | null = null;

  constructor() {
    super();
    this.spinner = ora({text: "", spinner: "dots"});
    this.keychainManager = new KeychainManager();
  }

  protected getCustomNetworks(): CustomNetworksConfig {
    return normalizeCustomNetworks(this.getConfigByKey(CUSTOM_NETWORKS_CONFIG_KEY));
  }

  // --- Browser-wallet (MetaMask) signing seam ------------------------------

  /**
   * Resolve the effective signing mode. Precedence: explicit --wallet flag >
   * config `walletMode` > a live wallet session > "keystore". An invalid flag
   * throws; an unknown config value warns and falls back to keystore.
   *
   * The live-session rung is what makes `genlayer wallet connect` alone enough:
   * once a session is up, bare commands default to browser signing without a
   * separate `config set walletMode browser`. Explicit `--wallet keystore` (or
   * `walletMode=keystore` in config) still overrides a live session, so opting
   * back out is one flag/config away.
   */
  protected resolveWalletMode(flag?: string): WalletMode {
    if (flag === "browser" || flag === "keystore") return flag;
    if (flag !== undefined) {
      throw new Error(`Invalid --wallet value '${flag}'. Use 'keystore' or 'browser'.`);
    }
    const cfg = this.getConfigByKey("walletMode");
    if (cfg === "browser") return "browser";
    if (cfg === "keystore") return "keystore"; // explicit opt-out wins over a live session
    if (cfg !== null && cfg !== undefined) {
      this.logWarning(`Ignoring invalid walletMode config value '${cfg}'. Using 'keystore'.`);
      return "keystore";
    }
    // No flag, no config: a live wallet session implies browser mode.
    if (this.hasLiveWalletSession()) return "browser";
    return "keystore";
  }

  /**
   * Cheap, synchronous "is a wallet session up?" gate: descriptor present and
   * its daemon pid still alive. This mirrors the pid rung of
   * resolveBrowserWalletSession — the authoritative /api/ping happens there when
   * the command actually runs, so a stale-but-pid-alive descriptor still gets
   * cleaned up and falls back correctly. Kept sync because resolveWalletMode
   * (and its callers) are sync. Never throws — a bad/locked descriptor file
   * just reads as "no session".
   */
  protected hasLiveWalletSession(): boolean {
    try {
      const descriptor = readDescriptor(descriptorPath(this));
      return descriptor !== null && isPidAlive(descriptor.pid);
    } catch {
      return false;
    }
  }

  protected isBrowserWallet(config: {wallet?: string}): boolean {
    return this.resolveWalletMode(config.wallet) === "browser";
  }

  /**
   * Validate flag combinations for browser-wallet mode. Kept here (not in
   * commander) so it is reusable and unit-testable. When browser: --password
   * always conflicts; --account conflicts where the command has it. The
   * invalid-value check now lives in resolveWalletMode.
   */
  protected assertWalletFlags(
    config: {wallet?: string; password?: string; account?: string},
    opts: {accountFlagExists: boolean; context: string},
  ): void {
    if (!this.isBrowserWallet(config)) {
      return;
    }
    if (config.password !== undefined) {
      throw new Error("--password cannot be used with --wallet browser");
    }
    if (opts.accountFlagExists && config.account !== undefined) {
      throw new Error("--account selects a keystore; not applicable with --wallet browser");
    }
  }

  /**
   * Open (or reuse) a browser-wallet session for the current process. Resolves
   * the chain, starts the bridge, prints the URL, and caches the session so
   * multi-tx flows share one browser tab. Never touches keystore code paths.
   */
  protected async getBrowserSession(
    opts: {network?: string; rpc?: string; fallback?: SessionFallback} = {},
  ): Promise<BrowserSession> {
    if (this.browserSession) return this.browserSession;

    const configuredChain = opts.network
      ? {...resolveNetwork(opts.network, this.getCustomNetworks())}
      : resolveNetwork(this.getConfig().network, this.getCustomNetworks());
    const rpcUrl = opts.rpc || configuredChain.rpcUrls.default.http[0];
    const chain = await resolveRpcChain(configuredChain, rpcUrl);

    // Prefer a persistent daemon session (connect-once). No live session →
    // auto-start one and leave it up for subsequent commands.
    this.browserSession = await resolveBrowserWalletSession({
      chain,
      rpcUrl,
      networkAlias: opts.network ?? this.getConfig().network,
      configManager: this,
      fallback: opts.fallback ?? "auto-start",
      log: (msg: string) => this.log(msg),
      logInfo: (msg: string) => this.logInfo(msg),
      logWarning: (msg: string) => this.logWarning(msg),
    });
    return this.browserSession;
  }

  protected async closeBrowserSession(finalMessage?: string): Promise<void> {
    if (!this.browserSession) return;
    const session = this.browserSession;
    this.browserSession = null;
    await session.close(finalMessage);
  }

  private async decryptKeystore(keystoreJson: string, attempt: number = 1): Promise<string> {
    try {
      const message = attempt === 1
        ? "Enter password to decrypt keystore:"
        : `Invalid password. Attempt ${attempt}/${BaseAction.MAX_PASSWORD_ATTEMPTS} - Enter password to decrypt keystore:`;
      const password = await this.promptPassword(message);
      const wallet = await ethers.Wallet.fromEncryptedJson(keystoreJson, password);

      return wallet.privateKey;
    } catch (error) {
      if (attempt >= BaseAction.MAX_PASSWORD_ATTEMPTS) {
        this.failSpinner(`Maximum password attempts exceeded (${BaseAction.MAX_PASSWORD_ATTEMPTS}/${BaseAction.MAX_PASSWORD_ATTEMPTS}).`);
      }
      return await this.decryptKeystore(keystoreJson, attempt + 1);
    }
  }

  protected isValidKeystoreFormat(data: any): boolean {
    // Standard web3 keystore format has 'crypto' (or 'Crypto') and 'address' fields
    return Boolean(
      data &&
      (data.crypto || data.Crypto) &&
      typeof data.address === "string"
    );
  }

  private formatOutput(data: any): string {
    if (typeof data === "string") {
      return data;
    }
    return inspect(data, { depth: null, colors: false });
  }

  private static announcedRpcHosts = new Set<string>();

  /**
   * Prints the RPC host a command talks to, once per host and run, on stderr
   * so --json output stays clean. The path and query are replaced by "/***":
   * keyed RPCs (Conduit) carry the API key there.
   */
  protected announceRpc(endpoint?: string): void {
    const host = rpcDisplayHost(endpoint);
    if (!host || BaseAction.announcedRpcHosts.has(host)) return;
    BaseAction.announcedRpcHosts.add(host);
    const line = `${chalk.dim(`RPC: ${host}`)}\n`;
    if (this.spinner?.isSpinning) {
      this.spinner.clear();
      process.stderr.write(line);
      this.spinner.render();
    } else {
      process.stderr.write(line);
    }
  }

  /** createClient from genlayer-js, announcing the RPC host it will use. */
  protected createGenLayerClient(config: Parameters<typeof createClient>[0]): GenLayerClient<GenLayerChain> {
    this.announceRpc(config?.endpoint ?? config?.chain?.rpcUrls?.default?.http?.[0]);
    return createClient(config) as GenLayerClient<GenLayerChain>;
  }

  protected async getClient(rpcUrl?: string, readOnly: boolean = false): Promise<GenLayerClient<GenLayerChain>> {
    if (!this._genlayerClient) {
      const network = resolveNetwork(this.getConfig().network, this.getCustomNetworks());

      // Lane B (browser wallet): a plain Address account + EIP-1193 provider
      // routes eth_sendTransaction through the bridge. Skip getAccount() so no
      // keystore/keychain/password prompt is ever triggered.
      if (this.walletModeOverride === "browser") {
        const session = await this.getBrowserSession({rpc: rpcUrl});
        this._genlayerClient = this.createGenLayerClient({
          chain: session.chain,
          endpoint: rpcUrl,
          account: session.signerAddress,
          provider: session.eip1193Provider,
        } as Parameters<typeof createClient>[0]);
        return this._genlayerClient;
      }

      const account = await this.getAccount(readOnly);
      const endpoint = rpcUrl || network.rpcUrls.default.http[0];
      const chain = await resolveRpcChain(network, endpoint);
      this._genlayerClient = this.createGenLayerClient({
        chain,
        endpoint,
        account: account,
      });
    }
    return this._genlayerClient;
  }

  protected resolveAccountName(): string {
    // Priority: explicit override > config active account > default
    if (this.accountOverride) {
      return this.accountOverride;
    }
    const activeAccount = this.getActiveAccount();
    if (activeAccount) {
      return activeAccount;
    }
    return BaseAction.DEFAULT_ACCOUNT_NAME;
  }

  /**
   * The keystore address of the resolved account — a pure file read, never a
   * password prompt or keychain touch. Shared by every read command so "who am
   * I" is answered identically. Throws if the account has no keystore.
   */
  protected async getSignerAddress(): Promise<Address> {
    const accountName = this.resolveAccountName();
    const keystorePath = this.getKeystorePath(accountName);
    if (!existsSync(keystorePath)) {
      throw new Error(`Account '${accountName}' not found.`);
    }
    const keystoreData = JSON.parse(readFileSync(keystorePath, "utf-8"));
    return this.getAddress(keystoreData);
  }

  /**
   * The connected address of a live browser-wallet session, or null. Read-only:
   * pings an already-running daemon and reads its live state (as `wallet status`
   * does) — never starts a daemon or opens a tab. The descriptor's own `address`
   * field is null until connect and not reliably rewritten, so we query state.
   */
  protected async liveSessionAddress(): Promise<Address | null> {
    try {
      const descriptor = readDescriptor(descriptorPath(this));
      if (!descriptor) {
        return null;
      }
      const client = new WalletSessionClient(descriptor);
      if (!(isPidAlive(descriptor.pid) && (await client.ping()))) {
        return null;
      }
      const state = await client.state().catch(() => null);
      return state?.connected && state.address ? (state.address as Address) : null;
    } catch {
      return null;
    }
  }

  /**
   * Resolve the identity a READ command should inspect without ever unlocking a
   * keystore — the single source of truth for connect-once identity across every
   * read. Precedence mirrors resolveWalletMode so "who am I" follows the same rule
   * as "how do I sign":
   *   1. `explicitAddress` — an explicit --beneficiary/--validator/--delegator
   *      override (pure read, no wallet).
   *   2. `--account <name>` — explicit keystore selection wins over a session.
   *   3. a live browser-wallet session's connected address — when a session is up
   *      (resolveWalletMode → "browser") that IS your active identity.
   *   4. the active account's keystore address (file read only, no password).
   *   5. last resort: a live session even if the mode wasn't "browser".
   * Throws only when nothing at all resolves.
   */
  protected async resolveActiveIdentity(
    options: {account?: string},
    explicitAddress?: string,
  ): Promise<Address> {
    if (explicitAddress) {
      return explicitAddress as Address;
    }
    if (options.account) {
      return await this.getSignerAddress();
    }

    if (this.resolveWalletMode() === "browser") {
      const sessionAddress = await this.liveSessionAddress();
      if (sessionAddress) {
        return sessionAddress;
      }
    }

    try {
      return await this.getSignerAddress();
    } catch (error) {
      const sessionAddress = await this.liveSessionAddress();
      if (sessionAddress) {
        return sessionAddress;
      }
      throw new Error(
        "No address to inspect. Pass an explicit address, select an account, or connect a wallet.",
      );
    }
  }

  private async getAccount(readOnly: boolean = false): Promise<Account | Address> {
    const accountName = this.resolveAccountName();
    const keystorePath = this.getKeystorePath(accountName);
    let decryptedPrivateKey;
    let keystoreJson: string;
    let keystoreData: any;

    if (!existsSync(keystorePath)) {
      await this.confirmPrompt(`Account '${accountName}' not found. Would you like to create it?`);
      decryptedPrivateKey = await this.createKeypairByName(accountName, false);
    }

    keystoreJson = readFileSync(keystorePath, "utf-8");
    keystoreData = JSON.parse(keystoreJson);

    if (!this.isValidKeystoreFormat(keystoreData)) {
      this.failSpinner("Invalid keystore format. Expected encrypted keystore file.", undefined, false);
      await this.confirmPrompt(`Would you like to recreate account '${accountName}'?`);
      decryptedPrivateKey = await this.createKeypairByName(accountName, true);
      keystoreJson = readFileSync(keystorePath, "utf-8");
      keystoreData = JSON.parse(keystoreJson);
    }

    if (readOnly) {
      return this.getAddress(keystoreData);
    }

    if (!decryptedPrivateKey) {
      const cachedKey = await this.keychainManager.getPrivateKey(accountName);
      if (cachedKey) {
        // Verify cached key matches keystore address
        const tempAccount = createAccount(cachedKey as Hash);
        const cachedAddress = tempAccount.address.toLowerCase();
        const keystoreAddress = `0x${keystoreData.address.toLowerCase().replace(/^0x/, '')}`;
        if (cachedAddress === keystoreAddress) {
          decryptedPrivateKey = cachedKey;
        } else {
          // Cached key doesn't match keystore - invalidate it
          await this.keychainManager.removePrivateKey(accountName);
          decryptedPrivateKey = await this.decryptKeystore(keystoreJson);
        }
      } else {
        decryptedPrivateKey = await this.decryptKeystore(keystoreJson);
      }
    }
    return createAccount(decryptedPrivateKey as Hash);
  }

  private getAddress(keystoreData: any): Address {
    const addr = keystoreData.address;
    return (addr.startsWith('0x') ? addr : `0x${addr}`) as Address;
  }

  protected async createKeypairByName(accountName: string, overwrite: boolean, passwordInput?: string): Promise<string> {
    const keystorePath = this.getKeystorePath(accountName);
    this.stopSpinner();

    if (existsSync(keystorePath) && !overwrite) {
      this.failSpinner(`Account '${accountName}' already exists. Use '--overwrite' to replace it.`);
    }

    const wallet = ethers.Wallet.createRandom();

    let password: string;
    if (passwordInput) {
      password = passwordInput;
    } else {
      password = await this.promptPassword("Enter a password to encrypt your keystore (minimum 8 characters):");
      const confirmPassword = await this.promptPassword("Confirm password:");
      if (password !== confirmPassword) {
        this.failSpinner("Passwords do not match");
      }
    }

    if (password.length < BaseAction.MIN_PASSWORD_LENGTH) {
      this.failSpinner(`Password must be at least ${BaseAction.MIN_PASSWORD_LENGTH} characters long`);
    }

    // Write standard web3 keystore format directly
    const encryptedJson = await wallet.encrypt(password);
    writeFileSync(keystorePath, encryptedJson);

    // Set as active account if no active account exists
    if (!this.getActiveAccount()) {
      this.setActiveAccount(accountName);
    }

    await this.keychainManager.removePrivateKey(accountName);

    return wallet.privateKey;
  }

  /**
   * inquirer throws an `ExitPromptError` ("User force closed the prompt") when a
   * prompt can't be satisfied — no TTY and no piped stdin. That message reads
   * exactly like the user hit Ctrl-C when in fact a required flag is missing.
   * Rewrite it into an actionable error naming the flag(s) that make the command
   * non-interactive. Crucially this only fires on an ACTUAL force-close: piped
   * stdin (how the e2e harness and automation supply the password) still feeds
   * inquirer normally, so we must NOT pre-empt with an `isTTY` guard.
   */
  private isExitPromptError(error: unknown): boolean {
    if (!error) return false;
    const name = (error as {name?: string}).name;
    const message = error instanceof Error ? error.message : String(error);
    return name === "ExitPromptError" || /force closed the prompt/i.test(message);
  }

  protected async promptPassword(message: string, nonInteractiveHint?: string): Promise<string> {
    try {
      const answer = await inquirer.prompt([
        {
          type: "password",
          name: "password",
          message: chalk.yellow(message),
          mask: "*",
          validate: (input: string) => {
            if (!input) {
              return "Password cannot be empty";
            }
            return true;
          },
        },
      ]);
      return answer.password;
    } catch (error) {
      if (this.isExitPromptError(error)) {
        const guidance =
          nonInteractiveHint ??
          "Provide the required value via the corresponding command flag to run non-interactively.";
        throw new Error(`No interactive terminal available for a password prompt. ${guidance}`);
      }
      throw error;
    }
  }

  protected async confirmPrompt(message: string): Promise<void> {
    const answer = await inquirer.prompt([
      {
        type: "confirm",
        name: "confirmAction",
        message: chalk.yellow(message),
        default: true,
      },
    ]);

    if (!answer.confirmAction) {
      this.logError("Operation aborted!");
      process.exit(0);
    }
  }

  protected log(message: string, data?: any): void {
    console.log(chalk.white(`\n${message}`));
    if (data !== undefined) console.log(this.formatOutput(data));
  }

  protected logSuccess(message: string, data?: any): void {
    console.log(chalk.green(`\n✔ ${message}`));
    if (data !== undefined) console.log(chalk.green(this.formatOutput(data)));
  }

  protected logInfo(message: string, data?: any): void {
    console.log(chalk.blue(`\nℹ ${message}`));
    if (data !== undefined) console.log(chalk.blue(this.formatOutput(data)));
  }

  protected logWarning(message: string, data?: any): void {
    console.log(chalk.yellow(`\n⚠ ${message}`));
    if (data !== undefined) console.log(chalk.yellow(this.formatOutput(data)));
  }

  protected logError(message: string, error?: any): void {
    console.error(chalk.red(`\n✖ ${message}`));
    if (error !== undefined) console.error(chalk.red(this.formatOutput(error)));
  }

  /**
   * Self-stake eligibility gate shared by the validator write commands
   * (staking validator-join / validator-deposit, vesting validator-create /
   * validator-deposit). Both StakingAction and VestingAction extend BaseAction,
   * so this is the common home they can both reach.
   *
   * Eligibility is SELF-stake only — delegated stake never counts. The minimum
   * is the on-chain `validatorMinStakeRaw` read from `getEpochInfo()`; never
   * hardcode it. Mirrors the wizard's epoch-0 carve-out (staking/wizard.ts):
   * at epoch 0 the minimum is not enforced, but the informational note is still
   * surfaced.
   *
   * Behaviour:
   *  - epoch 0: informational note only, never blocks. When the resulting
   *    self-stake already meets the minimum, the note says so without implying
   *    activation (the join only registers the validator).
   *  - resulting self-stake >= min: silent (already eligible).
   *  - resulting self-stake < min: block by THROWING (the caller's catch turns
   *    it into a failSpinner) unless `force` is set, in which case it warns and
   *    proceeds. The thrown/warned message names `--force`.
   */
  protected assertOrWarnSelfStakeMinimum(params: {
    currentEpoch: bigint;
    minStakeRaw: bigint;
    minStakeFormatted: string;
    resultingSelfStakeRaw: bigint;
    resultingSelfStakeFormatted: string;
    force?: boolean;
  }): void {
    const {
      currentEpoch,
      minStakeRaw,
      minStakeFormatted,
      resultingSelfStakeRaw,
      resultingSelfStakeFormatted,
      force,
    } = params;

    if (currentEpoch === 0n) {
      if (resultingSelfStakeRaw >= minStakeRaw) {
        this.logInfo(
          "Epoch 0: self-stake meets the current minimum. Registration does not imply activation; " +
            "check it with 'genlayer staking validator-info <validator-wallet>'.",
        );
        return;
      }
      this.logInfo(
        `Epoch 0: minimum self-stake not enforced yet. Note: this validator won't become active ` +
          `until its self-stake reaches ${minStakeFormatted}.`,
      );
      return;
    }

    if (resultingSelfStakeRaw >= minStakeRaw) {
      return;
    }

    const base =
      `Resulting self-stake ${resultingSelfStakeFormatted} is below the ${minStakeFormatted} minimum ` +
      `required to become an active validator. Only self-stake counts toward eligibility (delegated ` +
      `stake does not).`;

    if (force) {
      this.logWarning(
        `${base} Proceeding anyway because --force was set; the validator will stay inactive until ` +
          `its self-stake reaches the minimum.`,
      );
      return;
    }

    throw new Error(
      `${base} Increase the amount, or pass --force to proceed anyway (the validator will stay ` +
        `inactive until its self-stake reaches the minimum).`,
    );
  }

  protected startSpinner(message: string) {
    this.spinner.text = chalk.blue(`${message}`);
    this.spinner.start();
  }

  protected succeedSpinner(message: string, data?: any): void {
    if (data !== undefined) this.log("Result:", data);
    console.log('');
    this.spinner.succeed(chalk.green(message));
  }

  protected failSpinner(message: string, error?: any, shouldExit = true): void {
    if (error) this.log("Error:", error);
    console.log("");
    this.spinner.fail(chalk.red(message));
    if (shouldExit) {
      process.exit(1);
    }
  }

  protected stopSpinner(): void {
    this.spinner.stop();
  }

  protected setSpinnerText(message: string): void {
    this.spinner.text = chalk.blue(message);
  }
}

/** Host of an RPC URL for display: scheme dropped, any path or query shown as "/***". */
export function rpcDisplayHost(endpoint?: string): string | undefined {
  if (!endpoint) return undefined;
  try {
    const url = new URL(endpoint);
    const hidden = (url.pathname && url.pathname !== "/") || url.search ? "/***" : "";
    return `${url.host}${hidden}`;
  } catch {
    return undefined;
  }
}
