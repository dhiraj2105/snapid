/** Supported character sets. Frozen so no other code can tamper with them at runtime. */
export const ALPHABETS = Object.freeze({
  base58: "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
  base62: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  hex: "0123456789abcdef",
} as const);

/**
 * Default random segment length per alphabet: the shortest length that gives
 * at least 128 bits of entropy (base58: 22 → ~128.9 bits, base62: 22 → ~131 bits,
 * hex: 32 → 128 bits).
 */
export const DEFAULT_SIZES = Object.freeze({
  base58: 22,
  base62: 22,
  hex: 32,
} as const);

/** Default random segment length for the default alphabet (base58). */
export const DEFAULT_SIZE = DEFAULT_SIZES.base58;

/** Default options used when an option is not provided. */
export const DEFAULTS = Object.freeze({
  size: DEFAULT_SIZE,
  time: false,
  alphabet: "base58" as const,
});

/** Maximum random segment length accepted by Snapid. */
export const MAX_SIZE = 1024;

/** Maximum seed length, in characters, accepted by `seededId`. */
export const MAX_SEED_LENGTH = 4096;
