import { ALPHABETS, MAX_SIZE } from "../constants.js";
import type { AlphabetName } from "../types.js";

const hasOwn = (object: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(object, key);

/**
 * Throw unless `alphabet` names a supported alphabet. Uses an own-property check so
 * inherited keys such as "constructor" or "__proto__" are rejected.
 */
export function assertAlphabet(alphabet: unknown): asserts alphabet is AlphabetName {
  if (typeof alphabet !== "string" || !hasOwn(ALPHABETS, alphabet)) {
    throw new TypeError("alphabet must be one of: base58, base62, hex");
  }
}

/** Throw unless `size` is a whole number from 1 through MAX_SIZE. */
export function assertSize(size: unknown): asserts size is number {
  if (typeof size !== "number" || !Number.isInteger(size) || size < 1 || size > MAX_SIZE) {
    throw new RangeError(`size must be an integer from 1 through ${MAX_SIZE}`);
  }
}

/**
 * Throw unless `options` is a plain object containing only `allowed` keys, then
 * return a null-prototype copy so inherited or polluted properties are never read.
 */
export function readOptions(
  options: unknown,
  allowed: readonly string[],
  hint: (key: string) => string = () => "",
): Record<string, unknown> {
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("options must be a plain object");
  }

  const copy: Record<string, unknown> = Object.create(null);
  for (const key of Object.keys(options)) {
    if (!allowed.includes(key)) {
      throw new TypeError(
        `Unknown option "${key}". Allowed options: ${allowed.join(", ")}.${hint(key)}`,
      );
    }
    copy[key] = (options as Record<string, unknown>)[key];
  }
  return copy;
}
