import type { AlphabetName } from "../types.js";
/**
 * Throw unless `alphabet` names a supported alphabet. Uses an own-property check so
 * inherited keys such as "constructor" or "__proto__" are rejected.
 */
export declare function assertAlphabet(alphabet: unknown): asserts alphabet is AlphabetName;
/** Throw unless `size` is a whole number from 1 through MAX_SIZE. */
export declare function assertSize(size: unknown): asserts size is number;
/**
 * Throw unless `options` is a plain object containing only `allowed` keys, then
 * return a null-prototype copy so inherited or polluted properties are never read.
 */
export declare function readOptions(options: unknown, allowed: readonly string[], hint?: (key: string) => string): Record<string, unknown>;
