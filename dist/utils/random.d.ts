/**
 * Return `size` cryptographically secure random bytes from Web Crypto
 * (Node.js 20+, browsers, Deno).
 *
 * @param size - Number of bytes to generate.
 * @returns A byte array containing exactly `size` values.
 * @throws {RangeError} When `size` is not a valid non-negative integer.
 * @throws {Error} When no secure random source is available. Snapid never falls back to weak randomness.
 */
export declare function getRandomBytes(size: number): Uint8Array;
/**
 * Return `size` deterministic bytes for `seed`. NOT cryptographically secure:
 * anyone who knows or guesses the seed can reproduce the output.
 *
 * The output is a stable stream: the first `n` bytes for a seed are the same
 * no matter how many bytes are requested.
 *
 * @internal Used by `seededId`. Not part of the public API.
 */
export declare function getSeededBytes(size: number, seed: string): Uint8Array;
