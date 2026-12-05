import type { AlphabetName } from "../types.js";
/**
 * Fixed character widths keep timestamp prefixes lexicographically sortable.
 * Each width covers millisecond timestamps far beyond any realistic date
 * (base58: 8 → year ~6100, base62: 8 → year ~8800, hex: 13 → year ~144000).
 */
export declare const TIMESTAMP_WIDTHS: Readonly<Record<AlphabetName, number>>;
/**
 * Return the current Unix time in milliseconds, encoded as a fixed-width, sortable prefix.
 *
 * @param alphabet - Character set used for timestamp encoding.
 * @returns A padded timestamp prefix.
 * @throws {TypeError} When `alphabet` is not supported.
 * @throws {RangeError} When the clock is invalid or the timestamp does not fit the fixed width.
 */
export declare function getTimePrefix(alphabet?: AlphabetName): string;
