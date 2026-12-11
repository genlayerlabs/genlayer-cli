import {describe, test, expect, vi, afterEach} from "vitest";
import {BaseAction, rpcDisplayHost} from "../../src/lib/actions/BaseAction";

describe("rpcDisplayHost", () => {
  test("shows the host and hides any path or query", () => {
    expect(rpcDisplayHost("https://rpc.clarke.genlayer.com")).toBe("rpc.clarke.genlayer.com");
    expect(rpcDisplayHost("https://rpc.clarke.genlayer.com/")).toBe("rpc.clarke.genlayer.com");
    expect(rpcDisplayHost("https://rpc-x.t.conduit.xyz/SECRETKEY")).toBe("rpc-x.t.conduit.xyz/***");
    expect(rpcDisplayHost("https://node.example/rpc?apikey=SECRET")).toBe("node.example/***");
    expect(rpcDisplayHost("http://127.0.0.1:4000/api")).toBe("127.0.0.1:4000/***");
    expect(rpcDisplayHost(undefined)).toBeUndefined();
    expect(rpcDisplayHost("not a url")).toBeUndefined();
  });
});

describe("BaseAction.announceRpc", () => {
  afterEach(() => vi.restoreAllMocks());

  test("prints each host once, on stderr, without the key", () => {
    const write = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const action = new BaseAction() as any;

    action.announceRpc("https://announce-test.t.conduit.xyz/SECRETKEY");
    action.announceRpc("https://announce-test.t.conduit.xyz/SECRETKEY");
    action.announceRpc("https://announce-test-2.genlayer.com");

    const lines = write.mock.calls.map(c => String(c[0]));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("RPC: announce-test.t.conduit.xyz/***");
    expect(lines[1]).toContain("RPC: announce-test-2.genlayer.com");
    expect(lines.join("")).not.toContain("SECRETKEY");
  });
});
