import {describe, test, vi, beforeEach, afterEach, expect} from "vitest";
import {TraceAction, isMethodUnavailable, decodeReturnData} from "../../src/commands/transactions/trace";
import {abi} from "genlayer-js";
import type {TransactionHash} from "genlayer-js/types";

// TraceAction routes through the typed SDK action client.debugTraceTransaction
// (same wire call as the former raw client.request({method:
// "gen_dbg_traceTransaction"})).
const mockClient = {
  debugTraceTransaction: vi.fn(),
  request: vi.fn(),
};

function setupActionMocks(action: any) {
  vi.spyOn(action as any, "getClient").mockResolvedValue(mockClient);
  vi.spyOn(action as any, "startSpinner").mockImplementation(() => {});
  vi.spyOn(action as any, "succeedSpinner").mockImplementation(() => {});
  vi.spyOn(action as any, "failSpinner").mockImplementation(() => {});
  vi.spyOn(action as any, "setSpinnerText").mockImplementation(() => {});
}

const unsupported = Object.assign(new Error("RPC Request failed."), {
  code: -32004,
  details: "method not supported: gen_dbg_traceTransaction",
});
const hexOf = (bytes: Uint8Array) => "0x" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");

const txId = "0xdeadbeef" as TransactionHash;

describe("TraceAction", () => {
  let action: TraceAction;

  beforeEach(() => {
    vi.clearAllMocks();
    action = new TraceAction();
    setupActionMocks(action);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("fetches the trace via the typed SDK action", async () => {
    const trace = {calls: [], result: "ok"};
    mockClient.debugTraceTransaction.mockResolvedValue(trace);

    await action.trace({txId, round: 2});

    expect(mockClient.debugTraceTransaction).toHaveBeenCalledWith({hash: txId, round: 2});
    expect(action["succeedSpinner"]).toHaveBeenCalledWith("Execution trace retrieved", trace);
  });

  test("defaults round to 0", async () => {
    mockClient.debugTraceTransaction.mockResolvedValue({});

    await action.trace({txId});

    expect(mockClient.debugTraceTransaction).toHaveBeenCalledWith({hash: txId, round: 0});
  });

  test("reports when no trace is found", async () => {
    mockClient.debugTraceTransaction.mockResolvedValue(null);

    await action.trace({txId});

    expect(action["failSpinner"]).toHaveBeenCalledWith(
      "No trace found",
      `No execution trace found for transaction ${txId}`,
    );
  });

  test("handles errors", async () => {
    const err = new Error("trace boom");
    mockClient.debugTraceTransaction.mockRejectedValue(err);

    await action.trace({txId});

    expect(action["failSpinner"]).toHaveBeenCalledWith("Error retrieving execution trace", err);
  });

  test("does not fall back on a transaction error", async () => {
    const err = Object.assign(new Error("transaction not found"), {code: -32000});
    mockClient.debugTraceTransaction.mockRejectedValue(err);

    await action.trace({txId});

    expect(mockClient.request).not.toHaveBeenCalled();
    expect(action["failSpinner"]).toHaveBeenCalledWith("Error retrieving execution trace", err);
  });

  test("falls back to gen_getTransactionData and reports the decoded error", async () => {
    mockClient.debugTraceTransaction.mockRejectedValue(unsupported);
    const errorData = hexOf(abi.calldata.encode({data: "invalid_contract"}));
    mockClient.request.mockResolvedValue({
      round: 1,
      statusName: "Accepted",
      resultName: "MajorityAgree",
      txExecutionResultName: "FinishedWithError",
      returnData: errorData,
    });

    await action.trace({txId, round: 1});

    expect(mockClient.request).toHaveBeenCalledWith({method: "gen_getTransactionData", params: [{txId, round: 1}]});
    const [label, summary] = (action["succeedSpinner"] as any).mock.calls[0];
    expect(label).toMatch(/^Execution failed/);
    expect(summary.leaderExecution).toBe("FinishedWithError");
    expect(summary.error).toContain("invalid_contract");
    expect(summary.rawReturnData).toBe(errorData);
    expect(summary.source).toMatch(/fallback/);
  });

  test("fallback says when the node holds no execution output", async () => {
    mockClient.debugTraceTransaction.mockRejectedValue(unsupported);
    mockClient.request.mockResolvedValue({statusName: "Finalized", txExecutionResultName: "FinishedWithReturn", returnData: null});

    await action.trace({txId});

    const [label, summary] = (action["succeedSpinner"] as any).mock.calls[0];
    expect(label).toMatch(/^Execution result/);
    expect(summary.returnData).toBeNull();
    expect(summary.note).toMatch(/no execution output/);
  });

  test("reports both errors when the fallback also fails", async () => {
    mockClient.debugTraceTransaction.mockRejectedValue(unsupported);
    mockClient.request.mockRejectedValue(new Error("rate limited"));

    await action.trace({txId});

    const [label, details] = (action["failSpinner"] as any).mock.calls[0];
    expect(label).toBe("Execution trace not available");
    expect(details.fallbackError).toBe("rate limited");
  });
});

describe("isMethodUnavailable", () => {
  test("matches the node's -32004 and -32601 codes and messages, also on a nested cause", () => {
    expect(isMethodUnavailable({code: -32004})).toBe(true);
    expect(isMethodUnavailable({code: -32601})).toBe(true);
    expect(isMethodUnavailable(new Error("method not supported: gen_dbg_traceTransaction"))).toBe(true);
    expect(isMethodUnavailable({message: "wrapped", cause: {code: -32004}})).toBe(true);
    expect(isMethodUnavailable(new Error("transaction not found"))).toBe(false);
    expect(isMethodUnavailable(undefined)).toBe(false);
  });
});

describe("decodeReturnData", () => {
  test("decodes calldata, falls back to UTF-8 and handles empty input", () => {
    expect(decodeReturnData(hexOf(abi.calldata.encode("boom")))).toContain("boom");
    expect(decodeReturnData(hexOf(new TextEncoder().encode("plain error")))).toBeTypeOf("string");
    expect(decodeReturnData(null)).toBeNull();
    expect(decodeReturnData("0x")).toBeNull();
  });
});
