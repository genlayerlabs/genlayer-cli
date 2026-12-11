import {BaseAction} from "../../lib/actions/BaseAction";
import {abi} from "genlayer-js";
import {TransactionHash} from "genlayer-js/types";

export interface TraceParams {
  txId: TransactionHash;
  round?: number;
  rpc?: string;
  raw?: boolean;
}

export interface TraceOptions extends Omit<TraceParams, 'txId'> {}

const METHOD_NOT_FOUND_CODE = -32601;
const METHOD_NOT_SUPPORTED_CODE = -32004;
const METHOD_UNAVAILABLE_MESSAGE =
  /method\b.*\b(not found|not supported|not available|not allowed|does not exist)/i;

/**
 * True when the node rejected the method itself (its debug group is off),
 * not the transaction: the same rule genlayer-js 2.2.1 applies to broadcasts.
 */
export function isMethodUnavailable(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: any = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const code = Number(current.code);
    if (code === METHOD_NOT_FOUND_CODE || code === METHOD_NOT_SUPPORTED_CODE) return true;
    for (const text of [current.message, current.details, current.shortMessage]) {
      if (typeof text === "string" && METHOD_UNAVAILABLE_MESSAGE.test(text)) return true;
    }
    current = current.cause;
  }
  return false;
}

function hexToBytes(hex: string | null | undefined): Uint8Array | null {
  if (!hex || hex === "0x") return null;
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) return null;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

/** Converts a decoded calldata value to plain JSON: maps to objects, bytes to 0x hex, big integers to strings. */
export function toPlain(value: unknown): unknown {
  if (value instanceof Map) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) out[String(k)] = toPlain(v);
    return out;
  }
  if (value instanceof Uint8Array) {
    return "0x" + Array.from(value, b => b.toString(16).padStart(2, "0")).join("");
  }
  if (typeof value === "bigint") {
    return Number.isSafeInteger(Number(value)) ? Number(value) : value.toString();
  }
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === "object" && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toPlain(v)]));
  }
  if (value && typeof value === "object" && typeof (value as any).toString === "function") {
    return (value as any).toString();
  }
  return value;
}

/**
 * Decodes GenVM return data: calldata first, then UTF-8 text.
 * Returns undefined when the data is empty or cannot be decoded.
 */
export function decodeReturnData(hex: string | null | undefined): {value: unknown} | undefined {
  const bytes = hexToBytes(hex);
  if (!bytes) return undefined;
  try {
    return {value: toPlain(abi.calldata.decode(bytes))};
  } catch {
    try {
      return {value: new TextDecoder("utf-8", {fatal: true}).decode(bytes)};
    } catch {
      return undefined;
    }
  }
}

export interface ExecutionOutcome {
  /** GenVM result kind (Return, UserError, VMError, ...) when the data is a full GenVM result. */
  kind?: string;
  /** The return value, or the error payload when kind is not Return. */
  data: unknown;
  backtrace?: unknown;
  nondetDisagreement?: unknown;
}

/**
 * Picks the meaningful fields out of decoded return data. Nodes store either
 * the full GenVM result (a map with kind, data, backtrace, fees, storage
 * deltas, wasm hashes) or only the value; the bulky fields are left out.
 */
export function summarizeOutcome(decoded: unknown): ExecutionOutcome {
  if (decoded && typeof decoded === "object" && !Array.isArray(decoded) && "kind" in decoded) {
    const result = decoded as Record<string, unknown>;
    return {
      kind: typeof result.kind === "string" ? result.kind : String(result.kind),
      data: result.data ?? null,
      ...(result.backtrace != null ? {backtrace: result.backtrace} : {}),
      ...(result.nondet_disagreement != null ? {nondetDisagreement: result.nondet_disagreement} : {}),
    };
  }
  return {data: decoded};
}

export class TraceAction extends BaseAction {
  constructor() {
    super();
  }

  async trace({
    txId,
    round = 0,
    rpc,
    raw = false,
  }: TraceParams): Promise<void> {
    const client = await this.getClient(rpc, true);
    this.startSpinner(`Fetching execution trace for ${txId} (round: ${round})...`);

    try {
      const trace = await client.debugTraceTransaction({hash: txId, round});
      if (!trace) {
        this.failSpinner("No trace found", `No execution trace found for transaction ${txId}`);
        return;
      }

      this.succeedSpinner("Execution trace retrieved", trace);
    } catch (error) {
      if (isMethodUnavailable(error)) {
        await this.fallback(client, txId, round, error, raw);
        return;
      }
      this.failSpinner("Error retrieving execution trace", error);
    }
  }

  /**
   * The node does not serve gen_dbg_traceTransaction (its genlayer_debug group
   * is off). Report what gen_getTransactionData gives instead: the on-chain
   * outcome and the return data the node stored, which carries the contract's
   * error. Once the node enables the debug group, trace() returns the full
   * trace and this path is no longer taken.
   */
  private async fallback(client: any, txId: TransactionHash, round: number, traceError: unknown, raw: boolean): Promise<void> {
    this.setSpinnerText(`Trace not available on this RPC; reading the stored execution result for ${txId}...`);
    let data: any;
    try {
      data = await client.request({method: "gen_getTransactionData", params: [{txId, round}]});
    } catch (error) {
      this.failSpinner(
        "Execution trace not available",
        {
          trace: "gen_dbg_traceTransaction is not enabled on this RPC",
          traceError: (traceError as any)?.message ?? String(traceError),
          fallbackError: (error as any)?.message ?? String(error),
        },
      );
      return;
    }
    if (!data) {
      this.failSpinner("No trace found", `No execution data found for transaction ${txId}`);
      return;
    }

    const returnData: string | null = data.returnData ?? null;
    const decoded = decodeReturnData(returnData);
    const outcome = decoded ? summarizeOutcome(decoded.value) : undefined;
    const leaderExecution = data.txExecutionResultName ?? data.txExecutionResult;
    const failed =
      (data.txExecutionResultName && data.txExecutionResultName !== "FinishedWithReturn") ||
      (outcome?.kind !== undefined && outcome.kind !== "Return");

    let note: string | undefined;
    if (returnData === null || returnData === "0x") {
      note =
        "This node holds no execution output for this round (it did not execute the transaction, restarted or pruned it). Try another RPC with --rpc.";
    } else if (!decoded) {
      note = "The stored return data could not be decoded; see rawReturnData.";
    }

    const summary: Record<string, unknown> = {
      source:
        "gen_getTransactionData (fallback: gen_dbg_traceTransaction is not enabled on this RPC, so stdout, stderr and the GenVM log are unavailable)",
      round: data.round ?? round,
      status: data.statusName ?? data.status,
      consensusResult: data.resultName ?? data.result,
      leaderExecution,
    };
    if (outcome) {
      if (outcome.kind !== undefined) summary.kind = outcome.kind;
      summary[failed ? "error" : "returnValue"] = outcome.data;
      if (outcome.backtrace !== undefined) summary.backtrace = outcome.backtrace;
      if (outcome.nondetDisagreement !== undefined) summary.nondetDisagreement = outcome.nondetDisagreement;
    }
    if (note) summary.note = note;
    if (raw) {
      if (decoded) summary.decodedReturnData = decoded.value;
      summary.rawReturnData = returnData;
    } else if (decoded && returnData) {
      summary.hint = "Run with --raw for the full GenVM result (fees, storage deltas, wasm hashes) and the raw hex.";
    } else if (returnData) {
      summary.rawReturnData = returnData;
    }

    this.succeedSpinner(
      failed ? "Execution failed (summary; full trace not available on this RPC)" : "Execution result (summary; full trace not available on this RPC)",
      summary,
    );
  }
}
