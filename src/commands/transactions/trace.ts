import {BaseAction} from "../../lib/actions/BaseAction";
import {abi} from "genlayer-js";
import {TransactionHash} from "genlayer-js/types";

export interface TraceParams {
  txId: TransactionHash;
  round?: number;
  rpc?: string;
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

/** Best-effort readable form of GenVM return data: calldata first, then UTF-8 text. */
export function decodeReturnData(hex: string | null | undefined): string | null {
  if (!hex || hex === "0x") return null;
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) return null;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  try {
    return abi.calldata.toString(abi.calldata.decode(bytes));
  } catch {
    try {
      return new TextDecoder("utf-8", {fatal: true}).decode(bytes);
    } catch {
      return null;
    }
  }
}

export class TraceAction extends BaseAction {
  constructor() {
    super();
  }

  async trace({
    txId,
    round = 0,
    rpc,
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
        await this.fallback(client, txId, round, error);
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
  private async fallback(client: any, txId: TransactionHash, round: number, traceError: unknown): Promise<void> {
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
    const failed = data.txExecutionResultName && data.txExecutionResultName !== "FinishedWithReturn";
    const summary = {
      source:
        "gen_getTransactionData (fallback: gen_dbg_traceTransaction is not enabled on this RPC, so stdout, stderr and the GenVM log are unavailable)",
      round: data.round ?? round,
      status: data.statusName ?? data.status,
      consensusResult: data.resultName ?? data.result,
      leaderExecution: data.txExecutionResultName ?? data.txExecutionResult,
      ...(failed ? {error: decodeReturnData(returnData) ?? returnData} : {returnData: decodeReturnData(returnData) ?? returnData}),
      ...(returnData === null
        ? {note: "This node holds no execution output for this round (it did not execute the transaction, restarted or pruned it). Try another RPC with --rpc."}
        : {}),
      rawReturnData: returnData,
    };
    this.succeedSpinner(
      failed ? "Execution failed (summary; full trace not available on this RPC)" : "Execution result (summary; full trace not available on this RPC)",
      summary,
    );
  }
}
