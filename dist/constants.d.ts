/** Supported character sets. Frozen so no other code can tamper with them at runtime. */
export declare const ALPHABETS: Readonly<{
    readonly base58: "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    readonly base62: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    readonly hex: "0123456789abcdef";
}>;
/**
 * Default random segment length per alphabet: the shortest length that gives
 * at least 128 bits of entropy (base58: 22 → ~128.9 bits, base62: 22 → ~131 bits,
 * hex: 32 → 128 bits).
 */
export declare const DEFAULT_SIZES: Readonly<{
    readonly base58: 22;
    readonly base62: 22;
    readonly hex: 32;
}>;
/** Default random segment length for the default alphabet (base58). */
export declare const DEFAULT_SIZE: 22;
/** Default options used when an option is not provided. */
export declare const DEFAULTS: Readonly<{
    size: 22;
    time: false;
    alphabet: "base58";
}>;
/** Maximum random segment length accepted by Snapid. */
export declare const MAX_SIZE = 1024;
/** Maximum seed length, in characters, accepted by `seededId`. */
export declare const MAX_SEED_LENGTH = 4096;
