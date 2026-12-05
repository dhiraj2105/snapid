import { ALPHABETS } from "../constants.js";
import type { AlphabetName } from "../types.js";
import { getRandomBytes, getSeededBytes } from "./random.js";
import { assertAlphabet } from "./validate.js";

/**
 * Encode one byte into exactly one character from a named alphabet.
 *
 * This is a direct `byte % alphabet.length` mapping. For alphabets whose length
 * does not divide 256 (base58, base62) some characters are slightly more likely,
 * so do not use it to build unpredictable IDs; `snapid()` uses unbiased sampling.
 *
 * @param bytes - Source bytes to encode.
 * @param alphabet - Character set used for encoding.
 * @returns Characters in the same order as the source bytes.
 * @throws {TypeError} When `bytes` is not a Uint8Array or `alphabet` is not supported.
 */
export function encodeBase(bytes: Uint8Array, alphabet: AlphabetName = "base58"): string {
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError("bytes must be a Uint8Array");
  }
  assertAlphabet(alphabet);

  const chars = ALPHABETS[alphabet];
  let result = "";
  for (let i = 0; i < bytes.length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

/**
 * Build a string of `size` characters where every alphabet character is equally likely.
 *
 * Bytes at or above the largest multiple of the alphabet length are discarded
 * (rejection sampling), which removes modulo bias. Callers validate `size`.
 *
 * @internal
 */
export function randomString(size: number, alphabet: AlphabetName, seed?: string): string {
  assertAlphabet(alphabet);

  const chars = ALPHABETS[alphabet];
  const limit = 256 - (256 % chars.length);
  let result = "";
  let used = 0;

  while (result.length < size) {
    // Over-request a little so one batch is almost always enough.
    const batch = Math.ceil(((size - result.length) * 256) / limit) + 8;
    // Seeded bytes are a stable stream, so request past what was already consumed.
    const bytes =
      seed === undefined ? getRandomBytes(batch) : getSeededBytes(used + batch, seed).subarray(used);
    used += batch;

    for (let i = 0; i < bytes.length && result.length < size; i++) {
      if (bytes[i] < limit) result += chars[bytes[i] % chars.length];
    }
  }
  return result;
}
