import type { ALPHABETS } from "./constants.js";
/** Name of a supported character set. */
export type AlphabetName = keyof typeof ALPHABETS;
/** Options for {@link snapid}. */
export interface SnapIdOptions {
    /**
     * Random segment length, a whole number from 1 through 1024. Defaults to the
     * 128-bit length for the alphabet (22 for base58/base62, 32 for hex).
     */
    size?: number;
    /**
     * Prepend a fixed-width, sortable timestamp segment. The prefix reveals when
     * the ID was created and adds no unpredictability.
     */
    time?: boolean;
    /** Character set used for the timestamp and random segments. */
    alphabet?: AlphabetName;
}
/** Options for {@link seededId}. */
export interface SeededIdOptions {
    /** Output length, a whole number from 1 through 1024. Defaults as in {@link SnapIdOptions.size}. */
    size?: number;
    /** Character set used for output. */
    alphabet?: AlphabetName;
}
