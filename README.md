# Snapid

[Read the documentation website](https://dhiraj2105.github.io/snapid/) · [View on npm](https://www.npmjs.com/package/snapid) · [GitHub repository](https://github.com/dhiraj2105/snapid)

Snapid is a dependency-free, short identifier generator for Node.js, browsers, Deno, and JavaScript or TypeScript applications. Default IDs carry at least 128 bits of unbiased, cryptographically secure randomness, so they are safe for tokens and unguessable links. It also offers exact-length IDs, URL-safe alphabets, sortable timestamp prefixes, and a separate seeded generator for test fixtures.

## Features

- Secure, unbiased Web Crypto randomness in Node.js 20+, browsers, and Deno
- Three URL-safe alphabets: Base58, Base62, and hexadecimal
- 128-bit default length (22 characters for base58/base62, 32 for hex)
- Exact random segment lengths from 1 to 1024 characters
- Optional fixed-width timestamp prefixes
- Strict validation: unknown options, inherited property names, and polluted prototypes are rejected or ignored
- Reproducible test fixtures through a separate `seededId()` function
- Named, default, and backward-compatible exports
- First-class TypeScript declarations

## Installation

```bash
npm install snapid
```

## Quick start

```typescript
import snapid, { SnapId } from "snapid";

// Both APIs create a 22-character Base58 identifier (~128.9 bits).
const id = snapid();
const sameApi = SnapId();
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `number` | `22` (`32` for hex) | Exact length of the random segment, an integer from 1 through 1024. The defaults give at least 128 bits of entropy. |
| `time` | `boolean` | `false` | Adds a fixed-width timestamp prefix for sortable identifiers. The prefix reveals when the ID was created. |
| `alphabet` | `"base58" \| "base62" \| "hex"` | `"base58"` | Character set used by the identifier. |

Any other option throws a `TypeError`, so typos such as `{ lenght: 32 }` fail loudly instead of silently using the default.

## Examples

### Generate an exact-length identifier

```typescript
import snapid from "snapid";

const id = snapid({ size: 16 });
console.log(id);
```

### Generate a sortable timestamp ID

```typescript
import snapid from "snapid";

const id = snapid({ time: true });
console.log(id);
```

IDs generated with `time: true` start with a fixed-width prefix (8 characters, or 13 for hex). Later timestamps sort after earlier ones when the same alphabet is used. Anyone who sees the ID can read its creation time.

### Use a custom alphabet

```typescript
import snapid from "snapid";

const base62Id = snapid({ alphabet: "base62" }); // 22 characters
const hexId = snapid({ alphabet: "hex" });       // 32 characters
```

### Generate reproducible IDs

```typescript
import { seededId } from "snapid";

const first = seededId("fixture-1", { size: 12 });
const second = seededId("fixture-1", { size: 12 });

console.log(first === second); // true
```

> **Not secure.** Anyone who knows or guesses the seed can reproduce the ID. Use `seededId` only for tests and sample data, never for tokens, links, or user-facing IDs. It is deliberately a separate function so `snapid()` can never be made predictable by accident.

### Build short URLs

```typescript
import snapid from "snapid";

// Public, non-secret slug: short is fine.
const shortUrl = `https://example.com/${snapid({ size: 8 })}`;

// Grants access (invite, password reset, private share): keep the 128-bit default.
const inviteUrl = `https://example.com/invite/${snapid()}`;
```

## Choosing a size

Entropy in bits = `size × log2(alphabet length)`: about 5.86 bits per base58 character, 5.95 per base62, and 4 per hex.

| Use | Recommended |
| --- | --- |
| Tokens, API keys, session IDs, reset or invite links | Default (≥128 bits). Do not go shorter. |
| Database primary keys | Default, or at least 16 base58 characters (~94 bits) |
| Public short URLs that grant no access | 8–12 characters, but check for collisions on insert |

Collisions become likely after roughly `2^(bits/2)` IDs, for example after about 16 million 8-character base58 IDs.

## Public exports

```typescript
import snapid, {
  SnapId,
  seededId,
  ALPHABETS,
  DEFAULTS,
  DEFAULT_SIZE,
  DEFAULT_SIZES,
  MAX_SIZE,
  MAX_SEED_LENGTH,
  TIMESTAMP_WIDTHS,
  encodeBase,
  getRandomBytes,
  getTimePrefix,
} from "snapid";

import type { SnapIdOptions, SeededIdOptions, AlphabetName } from "snapid";
```

- `snapid` and `SnapId` create secure identifiers.
- `seededId` creates deterministic identifiers for tests (not secure).
- The constants are frozen and describe the defaults and limits.
- `getRandomBytes(size)` returns secure random bytes. `getTimePrefix` returns the timestamp prefix.
- `encodeBase` maps each byte with `byte % length`, which is biased for base58 and base62. Do not use it to build unpredictable IDs.

## Security

Unseeded IDs use the Web Crypto API (`globalThis.crypto.getRandomValues`), available in Node.js 20+, browsers, and Deno. Every alphabet character is equally likely: random bytes that would skew the distribution are discarded (rejection sampling). If Web Crypto is unavailable, Snapid throws an error instead of silently producing weak identifiers.

Hardening built in:

- The Web Crypto function is captured when the module loads, so code that runs later cannot swap it for a predictable one.
- Exported constants are frozen, so no other dependency can change the alphabets.
- Alphabet names must be own properties, so names such as `"constructor"` or `"__proto__"` are rejected.
- Options are copied without their prototype, so a polluted `Object.prototype` cannot change defaults.
- Releases are published from GitHub Actions with npm provenance.

Unknown options, non-object options, and invalid values throw `TypeError`. Invalid sizes throw `RangeError`.

To report a vulnerability, see [SECURITY.md](./SECURITY.md).

## Upgrading from 1.x

- Default length is now 22 (32 for hex) instead of 10. Pass `size: 10` if you need the old length for non-secret IDs.
- `snapid({ seed })` now throws. Use `seededId(seed, { size, alphabet })`. Seeded base58/base62 output differs from 1.x.
- `getRandomBytes(size, seed)` no longer accepts a seed.
- Base58 and base62 timestamp prefixes are 8 characters (were 7), so they stay sortable past 2039. Do not sort 1.x and 2.x timestamp IDs together.
- Node.js 20 or later is required.

## Development

```bash
npm install
npm test
npm run build
npm run example
```

Runnable source examples are available in [examples/](./examples).

## Contributing

Contributions are welcome! You can help by reporting bugs, suggesting improvements, improving documentation, or submitting code changes.

1. Fork the repository and create a branch for your change.
2. Install dependencies with `npm install`.
3. Make your changes and add or update tests as needed.
4. Run `npm test`, `npm run build`, and `npm run example`.
5. Open a pull request describing the change and its verification.

For larger changes, please open an issue first to discuss the approach. Keep pull requests focused and avoid including unrelated changes.

## Author

Built by [Dhiraj Kumar](https://dhirajkumar.co.in/), full-stack software developer. See more of my work at [dhirajkumar.co.in](https://dhirajkumar.co.in/).

## License

ISC
