/**
 * validation.js
 * Shared input limits and small validation helpers.
 * Every tool returns results in the same shape:
 *   { ok: true, value: ... }  or  { ok: false, error: "message" }
 */

export const LIMITS = Object.freeze({
  /** Default maximum number of characters accepted by text tools. */
  maxInputChars: 2_000_000,
  /** Markdown preview re-renders often, so it gets a smaller limit. */
  maxMarkdownChars: 500_000,
  /** Regex tester runs in a worker but we still cap the subject text. */
  maxRegexTextChars: 200_000,
  maxRegexPatternChars: 1_000,
  /** Number converter uses BigInt, whose parsing cost grows with length. */
  maxNumberChars: 10_000,
  maxUuidCount: 100,
});

export const ok = (value) => ({ ok: true, value });
export const fail = (error) => ({ ok: false, error });

/** Returns an error message when `text` is not a string or is too large; otherwise null. */
export function checkText(text, maxChars = LIMITS.maxInputChars) {
  if (typeof text !== "string") return "Input must be text.";
  if (text.length > maxChars) {
    return `Input is too large (${text.length.toLocaleString("en-US")} characters). The limit is ${maxChars.toLocaleString("en-US")}.`;
  }
  return null;
}

/** True when the string is empty or only whitespace. */
export function isBlank(text) {
  return typeof text !== "string" || text.trim() === "";
}

/** Parses a whole number inside [min, max]. Returns null when invalid. */
export function parseIntInRange(value, min, max) {
  const text = String(value).trim();
  if (!/^-?\d+$/.test(text)) return null;
  const number = Number(text);
  return Number.isSafeInteger(number) && number >= min && number <= max ? number : null;
}
