import { ALPHABETS } from "../constants.js";
import type { AlphabetName } from "../types.js";
import { assertAlphabet } from "./validate.js";

/**
 * Fixed character widths keep timestamp prefixes lexicographically sortable.
 * Each width covers millisecond timestamps far beyond any realistic date
 * (base58: 8 → year ~6100, base62: 8 → year ~8800, hex: 13 → year ~144000).
 */
export const TIMESTAMP_WIDTHS: Readonly<Record<AlphabetName, number>> = Object.freeze({
  base58: 8,
  base62: 8,
  hex: 13,
});

/**
 * Return the current Unix time in milliseconds, encoded as a fixed-width, sortable prefix.
 *
 * @param alphabet - Character set used for timestamp encoding.
 * @returns A padded timestamp prefix.
 * @throws {TypeError} When `alphabet` is not supported.
 * @throws {RangeError} When the clock is invalid or the timestamp does not fit the fixed width.
 */
export function getTimePrefix(alphabet: AlphabetName = "base58"): string {
  assertAlphabet(alphabet);

  const now = Date.now();
  if (!Number.isSafeInteger(now) || now < 0) {
    throw new RangeError("system clock returned an invalid timestamp");
  }

  const chars = ALPHABETS[alphabet];
  const base = BigInt(chars.length);
  let value = BigInt(now);
  let result = "";

  // Convert milliseconds to the selected base, most significant digit first.
  while (value > 0n) {
    result = chars[Number(value % base)] + result;
    value /= base;
  }

  const width = TIMESTAMP_WIDTHS[alphabet];
  if (result.length > width) {
    // A longer prefix would sort incorrectly, so refuse rather than break ordering.
    throw new RangeError("timestamp does not fit the fixed-width prefix");
  }
  return result.padStart(width, chars[0]);
}
