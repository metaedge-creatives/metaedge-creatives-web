import { describe, expect, it } from "vitest";
import { generateResetCode, hashResetCode, isValidResetCode, MAX_RESET_CODE_ATTEMPTS, RESET_CODE_TTL_MS } from "./password-reset-core";

describe("six-digit password reset rules", () => {
  it("always formats a six-digit code, including leading zeroes", () => {
    expect(generateResetCode(0)).toBe("000000");
    expect(generateResetCode(42)).toBe("000042");
    expect(generateResetCode(1_234_567)).toBe("234567");
  });

  it("accepts exactly six digits and rejects letters, spaces and other lengths", () => {
    expect(isValidResetCode("123456")).toBe(true);
    expect(isValidResetCode("000000")).toBe(true);
    expect(isValidResetCode("12345")).toBe(false);
    expect(isValidResetCode("1234567")).toBe(false);
    expect(isValidResetCode("12 456")).toBe(false);
    expect(isValidResetCode("abcdef")).toBe(false);
  });

  it("expires codes after exactly 10 minutes and allows at most 5 attempts", () => {
    expect(RESET_CODE_TTL_MS).toBe(10 * 60 * 1000);
    expect(MAX_RESET_CODE_ATTEMPTS).toBe(5);
  });

  it("does not store a readable code as the hash and normalizes email casing", async () => {
    const hash = await hashResetCode("Owner@Example.com", "123456");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("123456");
    expect(hash).toBe(await hashResetCode("owner@example.com", "123456"));
    expect(hash).not.toBe(await hashResetCode("owner@example.com", "654321"));
  });
});
