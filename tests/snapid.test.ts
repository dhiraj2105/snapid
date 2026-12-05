import { afterEach, describe, expect, it, vi } from "vitest";
import snapid, { SnapId, seededId } from "../src/snapid";
import { ALPHABETS, DEFAULTS, DEFAULT_SIZES, MAX_SEED_LENGTH } from "../src/constants";
import { encodeBase } from "../src/utils/encode";
import { getRandomBytes } from "../src/utils/random";
import { getTimePrefix } from "../src/utils/time";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Import a fresh copy of the library after stubbing globals (crypto is captured at load). */
const freshSnapid = async () => (await import("../src/snapid")).snapid;

describe("snapid basic behavior", () => {
  it("defaults to a 22-character Base58 ID (≥128 bits)", () => {
    const id = snapid();
    expect(id).toHaveLength(22);
    expect([...id].every((char) => ALPHABETS.base58.includes(char))).toBe(true);
  });

  it("uses a 128-bit default length for every alphabet", () => {
    for (const name of Object.keys(ALPHABETS) as (keyof typeof ALPHABETS)[]) {
      const id = snapid({ alphabet: name });
      expect(id).toHaveLength(DEFAULT_SIZES[name]);
      expect(DEFAULT_SIZES[name] * Math.log2(ALPHABETS[name].length)).toBeGreaterThanOrEqual(128);
    }
  });

  it("supports every exported alphabet", () => {
    for (const [name, alphabet] of Object.entries(ALPHABETS)) {
      const id = snapid({ alphabet: name as keyof typeof ALPHABETS, size: 24 });
      expect(id).toHaveLength(24);
      expect([...id].every((char) => alphabet.includes(char))).toBe(true);
    }
  });

  it("returns the exact configured size", () => {
    expect(snapid({ size: 1 })).toHaveLength(1);
    expect(snapid({ size: 1024 })).toHaveLength(1024);
  });

  it("provides named, default, and legacy exports", () => {
    expect(SnapId()).toBeTypeOf("string");
  });
});

describe("timestamp prefixes", () => {
  it("prepends fixed-width sortable prefixes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const earlier = snapid({ time: true, size: 4 });
    vi.setSystemTime(new Date("2026-01-01T00:00:00.001Z"));
    const later = snapid({ time: true, size: 4 });

    expect(earlier).toHaveLength(12);
    expect(later).toHaveLength(12);
    expect(earlier.slice(0, 8) < later.slice(0, 8)).toBe(true);
  });

  it("stays sortable past 2039, where a 7-character base58 prefix would overflow", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2039-12-01T00:00:00.000Z"));
    const before = getTimePrefix("base58");
    vi.setSystemTime(new Date("2040-01-01T00:00:00.000Z"));
    const after = getTimePrefix("base58");
    expect(before).toHaveLength(8);
    expect(after).toHaveLength(8);
    expect(before < after).toBe(true);
  });

  it("uses fixed-width timestamp prefixes for hex", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    expect(snapid({ time: true, alphabet: "hex", size: 4 })).toHaveLength(17);
  });

  it("rejects an invalid clock", () => {
    vi.spyOn(Date, "now").mockReturnValueOnce(Number.NaN);
    expect(() => getTimePrefix()).toThrow(RangeError);
  });
});

describe("seeded IDs", () => {
  it("is reproducible for the same seed", () => {
    expect(seededId("user-123", { size: 32 })).toBe(seededId("user-123", { size: 32 }));
  });

  it("differs across seeds", () => {
    expect(seededId("user-123")).not.toBe(seededId("user-456"));
  });

  it("keeps output stable across sizes", () => {
    expect(seededId("prefix", { size: 64 }).startsWith(seededId("prefix", { size: 8 }))).toBe(true);
  });

  it("cannot be reached through snapid()", () => {
    expect(() => snapid({ seed: "x" } as never)).toThrow(/seededId/);
  });

  it("rejects empty, non-string, and oversized seeds", () => {
    expect(() => seededId("")).toThrow(TypeError);
    expect(() => seededId(123 as never)).toThrow(TypeError);
    expect(() => seededId("a".repeat(MAX_SEED_LENGTH + 1))).toThrow(TypeError);
    expect(() => seededId("x", { time: true } as never)).toThrow(TypeError);
  });
});

describe("validation", () => {
  it("rejects invalid sizes", () => {
    for (const size of [0, 1025, 2.5, Number.NaN, Infinity, "10"]) {
      expect(() => snapid({ size: size as number })).toThrow(RangeError);
    }
  });

  it("rejects invalid types", () => {
    expect(() => snapid({ time: "yes" as unknown as boolean })).toThrow(TypeError);
    expect(() => snapid({ alphabet: "base64" as never })).toThrow(TypeError);
  });

  it("rejects inherited property names as alphabets", () => {
    for (const name of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
      expect(() => snapid({ alphabet: name as never })).toThrow(TypeError);
      expect(() => encodeBase(new Uint8Array(2), name as never)).toThrow(TypeError);
      expect(() => getTimePrefix(name as never)).toThrow(TypeError);
    }
  });

  it("rejects unknown option keys and non-object options", () => {
    expect(() => snapid({ lenght: 32 } as never)).toThrow(/Unknown option "lenght"/);
    expect(() => snapid({ secure: true } as never)).toThrow(TypeError);
    for (const bad of [null, "x", 5, [1]]) {
      expect(() => snapid(bad as never)).toThrow(TypeError);
    }
  });

  it("ignores polluted Object.prototype values", () => {
    const proto = Object.prototype as Record<string, unknown>;
    proto.size = 1;
    proto.alphabet = "constructor";
    try {
      expect(snapid()).toHaveLength(22);
    } finally {
      delete proto.size;
      delete proto.alphabet;
    }
  });
});

describe("tamper resistance", () => {
  it("freezes exported constants", () => {
    expect(Object.isFrozen(ALPHABETS)).toBe(true);
    expect(Object.isFrozen(DEFAULTS)).toBe(true);
    expect(Object.isFrozen(DEFAULT_SIZES)).toBe(true);
    expect(() => {
      (ALPHABETS as Record<string, string>).base58 = "aa";
    }).toThrow(TypeError);
  });

  it("keeps the crypto source captured at load if globalThis.crypto is replaced later", () => {
    const fake = { getRandomValues: <T extends ArrayBufferView>(a: T) => a };
    vi.stubGlobal("crypto", fake);
    expect(new Set(Array.from({ length: 20 }, () => snapid())).size).toBe(20);
  });
});

describe("secure randomness", () => {
  it("skips bytes that would cause modulo bias", async () => {
    // For base58 the cutoff is 232: 250 must be rejected, 0 and 1 kept.
    vi.stubGlobal("crypto", {
      getRandomValues: <T extends ArrayBufferView>(array: T): T => {
        const bytes = array as unknown as Uint8Array;
        bytes.fill(250);
        bytes[1] = 0;
        bytes[3] = 1;
        return array;
      },
    });
    expect((await freshSnapid())({ size: 2 })).toBe("12");
  });

  it("throws when no secure random source exists", async () => {
    vi.stubGlobal("crypto", undefined);
    const fresh = await freshSnapid();
    expect(() => fresh()).toThrow(/unavailable/);
  });

  it("fills buffers larger than the 65,536-byte Web Crypto limit", () => {
    const bytes = getRandomBytes(200_000);
    expect(bytes).toHaveLength(200_000);
    expect(bytes.subarray(150_000).some((b) => b !== 0)).toBe(true);
  });

  it("produces a roughly uniform character distribution", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 60; i++) {
      for (const char of snapid({ size: 1024, alphabet: "base62" })) {
        counts.set(char, (counts.get(char) ?? 0) + 1);
      }
    }
    const expected = (60 * 1024) / 62;
    // Biased modulo sampling would push the first 8 characters ~25% above the rest.
    for (const char of ALPHABETS.base62) {
      expect(Math.abs((counts.get(char) ?? 0) - expected) / expected).toBeLessThan(0.15);
    }
  });
});

describe("uniqueness", () => {
  it("generates 10000 distinct IDs", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 10_000; i++) ids.add(snapid());
    expect(ids.size).toBe(10_000);
  });
});
