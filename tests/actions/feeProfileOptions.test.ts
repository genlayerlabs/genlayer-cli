import {describe, test, expect, vi} from "vitest";
import {parseFeeEstimateOptions, resolveTransactionFees} from "../../src/commands/contracts/fees";

describe("fee profile-only options (#464)", () => {
  test("--fee-preset without --fee-profile is rejected", () => {
    expect(() => parseFeeEstimateOptions({feePreset: "high"})).toThrow("--fee-preset requires --fee-profile");
  });

  test("--appeal-rounds without --fee-profile is rejected", () => {
    expect(() => parseFeeEstimateOptions({appealRounds: "2"})).toThrow("--appeal-rounds requires --fee-profile");
  });

  test("--fee-preset with --fees but no --fee-profile is rejected", () => {
    expect(() => parseFeeEstimateOptions({fees: "{}", feePreset: "low"})).toThrow(
      "--fee-preset requires --fee-profile",
    );
  });

  test("no profile options still returns undefined", () => {
    expect(parseFeeEstimateOptions({})).toBeUndefined();
  });

  test("write/deploy path rejects --fee-preset without --fee-profile", async () => {
    const client = {estimateTransactionFees: vi.fn()};
    await expect(resolveTransactionFees(client, {feePreset: "high"} as any)).rejects.toThrow(
      "--fee-preset requires --fee-profile",
    );
    expect(client.estimateTransactionFees).not.toHaveBeenCalled();
  });

  test("write/deploy path without profile options is unchanged", async () => {
    await expect(resolveTransactionFees({}, {} as any)).resolves.toBeUndefined();
  });
});
