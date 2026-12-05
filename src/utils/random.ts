import { MAX_SEED_LENGTH } from "../constants.js";

type GetRandomValues = <T extends ArrayBufferView>(array: T) => T;

/** Web Crypto limits one getRandomValues call to 65,536 bytes. */
const MAX_CHUNK = 65_536;

/**
 * Capture Web Crypto once, when the module loads, so code that runs later cannot
 * swap `crypto.getRandomValues` for a predictable function.
 */
const secureRandomValues: GetRandomValues | undefined = (() => {
  const webCrypto = (globalThis as { crypto?: { getRandomValues?: GetRandomValues } }).crypto;
  return typeof webCrypto?.getRandomValues === "function"
    ? webCrypto.getRandomValues.bind(webCrypto)
    : undefined;
})();

/**
 * Return `size` cryptographically secure random bytes from Web Crypto
 * (Node.js 20+, browsers, Deno).
 *
 * @param size - Number of bytes to generate.
 * @returns A byte array containing exactly `size` values.
 * @throws {RangeError} When `size` is not a valid non-negative integer.
 * @throws {Error} When no secure random source is available. Snapid never falls back to weak randomness.
 */
export function getRandomBytes(size: number): Uint8Array {
  if (!Number.isSafeInteger(size) || size < 0) {
    throw new RangeError("size must be a non-negative integer");
  }
  if (!secureRandomValues) {
    throw new Error("Secure random number generation is unavailable in this environment");
  }

  const bytes = new Uint8Array(size);
  for (let offset = 0; offset < size; offset += MAX_CHUNK) {
    secureRandomValues(bytes.subarray(offset, Math.min(offset + MAX_CHUNK, size)));
  }
  return bytes;
}

/**
 * Return `size` deterministic bytes for `seed`. NOT cryptographically secure:
 * anyone who knows or guesses the seed can reproduce the output.
 *
 * The output is a stable stream: the first `n` bytes for a seed are the same
 * no matter how many bytes are requested.
 *
 * @internal Used by `seededId`. Not part of the public API.
 */
export function getSeededBytes(size: number, seed: string): Uint8Array {
  if (!Number.isSafeInteger(size) || size < 0) {
    throw new RangeError("size must be a non-negative integer");
  }
  if (typeof seed !== "string" || seed.length === 0 || seed.length > MAX_SEED_LENGTH) {
    throw new TypeError(`seed must be a non-empty string of at most ${MAX_SEED_LENGTH} characters`);
  }

  const bytes = new Uint8Array(size);
  const seedBytes = new TextEncoder().encode(seed);
  let h1 = 0xdeadbeef ^ seedBytes.length;
  let h2 = 0x41c6ce57 ^ seedBytes.length;

  // Mix every UTF-8 seed byte into two independent hash values.
  for (let i = 0; i < seedBytes.length; i++) {
    h1 = Math.imul(h1 ^ seedBytes[i], 0x85ebca6b);
    h2 = Math.imul(h2 ^ seedBytes[i], 0xc2b2ae35);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 0x7feb352d) ^ Math.imul(h2 ^ (h2 >>> 13), 0x846ca68c);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 0x846ca68c) ^ Math.imul(h1 ^ (h1 >>> 16), 0x995b1b4c);

  let a = (h1 ^ h2) >>> 0;
  let b = (h2 ^ 0xdeadbeef) >>> 0;
  let c = (h1 ^ 0x41c6ce57) >>> 0;
  let d = (h2 ^ 0x9e3779b9) >>> 0;

  // Generate bytes with a small four-state arithmetic PRNG.
  for (let i = 0; i < size; i++) {
    a = (a + b) >>> 0;
    b = (b + c) >>> 0;
    c = (c + d) >>> 0;
    d = (d + a) >>> 0;
    bytes[i] = (d ^ (d >>> 8)) & 0xff;
  }
  return bytes;
}
