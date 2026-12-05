import type { AlphabetName } from "../types.js";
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
export declare function encodeBase(bytes: Uint8Array, alphabet?: AlphabetName): string;
/**
 * Build a string of `size` characters where every alphabet character is equally likely.
 *
 * Bytes at or above the largest multiple of the alphabet length are discarded
 * (rejection sampling), which removes modulo bias. Callers validate `size`.
 *
 * @internal
 */
export declare function randomString(size: number, alphabet: AlphabetName, seed?: string): string;
