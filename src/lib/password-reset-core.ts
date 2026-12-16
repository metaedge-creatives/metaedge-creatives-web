export const RESET_CODE_TTL_MS = 10 * 60 * 1000;
export const MAX_RESET_CODE_ATTEMPTS = 5;

export function isValidResetCode(code: string) {
  return /^\d{6}$/.test(code);
}

export function generateResetCode(randomValue: number) {
  if (!Number.isInteger(randomValue) || randomValue < 0) throw new Error("A non-negative integer is required");
  return String(randomValue % 1_000_000).padStart(6, "0");
}

export async function hashResetCode(email: string, code: string) {
  const bytes = new TextEncoder().encode(`${email.trim().toLowerCase()}:${code}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
