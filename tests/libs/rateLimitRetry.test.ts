import {describe, test, expect, vi} from "vitest";
import {dropRateLimitLogs, isRateLimited, retryOnRateLimit, withRateLimitRetry} from "../../src/lib/clients/rateLimitRetry";

const nodeLimit = {code: -32005, message: "rate limit exceeded for method: eth_call"};
const conduitLimit = Object.assign(new Error("An unknown RPC error occurred."), {
  cause: {code: -32017, message: "Rate Limit Exceeded. Please get an api key"},
});
const noSleep = {sleep: async () => {}, random: () => 0.5};

describe("isRateLimited", () => {
  test("matches node and Conduit limits, HTTP 429 and nested causes", () => {
    expect(isRateLimited(nodeLimit)).toBe(true);
    expect(isRateLimited(conduitLimit)).toBe(true);
    expect(isRateLimited({status: 429})).toBe(true);
    expect(isRateLimited(new Error("Details: Rate Limit Exceeded"))).toBe(true);
    expect(isRateLimited(new Error("execution reverted"))).toBe(false);
    expect(isRateLimited({code: -32000})).toBe(false);
    expect(isRateLimited(undefined)).toBe(false);
  });
});

describe("retryOnRateLimit", () => {
  test("retries a rate-limited call until it succeeds, with growing delays", async () => {
    const sleep = vi.fn(async () => {});
    const fn = vi.fn().mockRejectedValueOnce(nodeLimit).mockRejectedValueOnce(conduitLimit).mockResolvedValue("ok");

    await expect(retryOnRateLimit(fn, {sleep, random: () => 1, baseDelayMs: 100})).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls.map(c => (c as unknown[])[0])).toEqual([100, 200]);
  });

  test("does not retry other errors", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("execution reverted"));
    await expect(retryOnRateLimit(fn, noSleep)).rejects.toThrow("execution reverted");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test("gives up after the retry budget and throws the rate-limit error", async () => {
    const fn = vi.fn().mockRejectedValue(nodeLimit);
    await expect(retryOnRateLimit(fn, {...noSleep, retries: 2})).rejects.toBe(nodeLimit);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  test("caps the delay", async () => {
    const sleep = vi.fn(async () => {});
    const fn = vi.fn().mockRejectedValue(nodeLimit);
    await expect(retryOnRateLimit(fn, {sleep, random: () => 1, retries: 5, baseDelayMs: 1000, maxDelayMs: 3000})).rejects.toBe(nodeLimit);
    expect(sleep.mock.calls.map(c => (c as unknown[])[0])).toEqual([1000, 2000, 3000, 3000, 3000]);
  });
});

describe("withRateLimitRetry", () => {
  test("re-runs a client method that was rate limited and passes its arguments", async () => {
    const getValidatorInfo = vi.fn().mockRejectedValueOnce(nodeLimit).mockResolvedValue({address: "0x1"});
    const client = withRateLimitRetry({getValidatorInfo, chain: {id: 4221}}, noSleep);

    await expect(client.getValidatorInfo("0x1")).resolves.toEqual({address: "0x1"});
    expect(getValidatorInfo).toHaveBeenCalledTimes(2);
    expect(getValidatorInfo).toHaveBeenLastCalledWith("0x1");
    expect(client.chain).toEqual({id: 4221});
  });

  test("calls a successful method once and leaves synchronous methods alone", async () => {
    const read = vi.fn().mockResolvedValue(1);
    const format = vi.fn().mockReturnValue("x");
    const client = withRateLimitRetry({read, format}, noSleep);

    await expect(client.read()).resolves.toBe(1);
    expect(client.format()).toBe("x");
    expect(read).toHaveBeenCalledTimes(1);
  });

  test("drops the transport's rate-limit log lines but keeps other errors", () => {
    const log = vi.fn();
    const filtered = dropRateLimitLogs(log);

    filtered("GenLayer RPC error (eth_call):", "rate limit exceeded for method: eth_call");
    filtered("GenLayer RPC error (eth_call):", "Rate Limit Exceeded. Please get an api key");
    filtered("GenLayer RPC error (eth_call):", "execution reverted");
    filtered("something else about rate limits");

    expect(log.mock.calls).toEqual([
      ["GenLayer RPC error (eth_call):", "execution reverted"],
      ["something else about rate limits"],
    ]);
  });
});
