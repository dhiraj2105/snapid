import { DEFAULTS, DEFAULT_SIZES } from "./constants.js";
import type { SeededIdOptions, SnapIdOptions } from "./types.js";
import { randomString } from "./utils/encode.js";
import { getTimePrefix } from "./utils/time.js";
import { assertAlphabet, assertSize, readOptions } from "./utils/validate.js";

const SNAPID_OPTIONS = ["size", "time", "alphabet"] as const;
const SEEDED_OPTIONS = ["size", "alphabet"] as const;

const seedHint = (key: string): string =>
  key === "seed"
    ? " Seeded IDs are predictable, so they moved to seededId(seed, options)."
    : "";

/**
 * Generate an unpredictable, URL-safe identifier from cryptographically secure,
 * unbiased random bytes. With default options it has at least 128 bits of entropy.
 *
 * @param options - Optional length, alphabet, and timestamp settings.
 * @returns A URL-safe identifier.
 * @throws {TypeError} When options are not a plain object, contain an unknown key, or have a wrong type.
 * @throws {RangeError} When `size` is outside 1–1024.
 * @throws {Error} When no secure random source is available.
 */
export function snapid(options: SnapIdOptions = {}): string {
  const opts = readOptions(options, SNAPID_OPTIONS, seedHint);

  const alphabet = opts.alphabet === undefined ? DEFAULTS.alphabet : opts.alphabet;
  assertAlphabet(alphabet);
  const size = opts.size === undefined ? DEFAULT_SIZES[alphabet] : opts.size;
  assertSize(size);
  const time = opts.time === undefined ? DEFAULTS.time : opts.time;
  if (typeof time !== "boolean") {
    throw new TypeError("time must be a boolean");
  }

  // A timestamp prefix makes IDs created later sort after IDs created earlier.
  const timestampSegment = time ? getTimePrefix(alphabet) : "";
  return timestampSegment + randomString(size, alphabet);
}

/**
 * Generate a deterministic identifier: the same seed and options always give the same ID.
 *
 * NOT SECURE. Anyone who knows or can guess the seed can reproduce the ID. Use it
 * only for test fixtures and repeatable sample data, never for tokens, secrets,
 * session or reset links, or any ID that must not be guessed.
 *
 * @param seed - Non-empty string of at most 4096 characters.
 * @param options - Optional length and alphabet settings.
 * @returns A reproducible identifier.
 * @throws {TypeError} When `seed` or options are invalid.
 * @throws {RangeError} When `size` is outside 1–1024.
 */
export function seededId(seed: string, options: SeededIdOptions = {}): string {
  const opts = readOptions(options, SEEDED_OPTIONS);

  const alphabet = opts.alphabet === undefined ? DEFAULTS.alphabet : opts.alphabet;
  assertAlphabet(alphabet);
  const size = opts.size === undefined ? DEFAULT_SIZES[alphabet] : opts.size;
  assertSize(size);

  return randomString(size, alphabet, seed);
}

/** Backward-compatible named alias for {@link snapid}. */
export const SnapId = snapid;

/** Default export for convenience. */
export default snapid;
