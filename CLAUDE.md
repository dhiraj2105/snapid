# snapid

Zero-dependency TypeScript library (npm: `snapid`) that generates short, URL-safe IDs for Node.js, browsers and Deno. ESM only (`"type": "module"`).

## Commands

- `npm test` — vitest (tests import from `src/`, not `dist/`)
- `npm run build` — clean + `tsc` into `dist/`
- `npm run example` — build, then run `examples/basic.mjs`

## Layout

- `src/snapid.ts` — `snapid(options)` (secure; alias `SnapId`, default export) and `seededId(seed, options)` (deterministic, insecure, fixtures only). `seed` is deliberately not a `snapid` option.
- `src/utils/random.ts` — `getRandomBytes` (Web Crypto, captured at module load, chunked at 65,536 bytes) and internal `getSeededBytes`. No Node-only imports: the package must load in browsers and Deno. Requires Node 20+.
- `src/utils/validate.ts` — shared option, alphabet and size checks. Use it for any new option.
- `src/utils/encode.ts` — `randomString` (used by `snapid`) uses rejection sampling to avoid modulo bias. The seeded PRNG is a stable stream, so it requests a longer prefix and skips the bytes already used. `encodeBase` is a public utility that maps bytes directly and is biased.
- `src/utils/time.ts` — fixed-width prefix from `Date.now()` (base58/base62: 8 chars, hex: 13) so IDs sort by creation time. Throws rather than overflow.
- `src/constants.ts` — frozen `ALPHABETS`, `DEFAULT_SIZES` (128-bit: 22/22/32), `DEFAULTS`, `MAX_SIZE = 1024`, `MAX_SEED_LENGTH`.
- `src/index.ts` — public exports. Anything new that should be public must be added here.
- `docs/` — static GitHub Pages site (plain HTML/CSS/JS, no build) plus `llms.txt` and `llms-full.txt`. A strict CSP is set in `index.html`: no inline scripts or styles, and only `api.npmjs.org` for fetches.

## Security rules

- Never weaken defaults: the default output must stay ≥128 bits, unbiased, and from Web Crypto with no weak fallback.
- Look up alphabets by own property only (`assertAlphabet`), and keep exported constants frozen.
- Reject unknown options rather than ignoring them.
- Pin GitHub Actions to commit SHAs. CI runs `npm audit` and checks that `dist/` matches source.

## Conventions

- Relative imports in `src/` use the `.js` extension (NodeNext resolution).
- `dist/` is committed. Rebuild it after changing `src/`.
- Invalid options throw `TypeError`, or `RangeError` for `size`. Keep the error messages consistent across modules.
- Conventional commits (`feat:`, `fix:`, `docs:`, `style:`, `chore:`).
- Record notable changes in `changes.md`. `COMMIT_GUIDE.md` covers only the latest release.

## Release

The version lives in `package.json`, `package-lock.json`, `docs/llms.txt`, `docs/llms-full.txt` and the JSON-LD in `docs/index.html`. Keep all five in step.
Push to `main` to run CI and deploy `docs/`. Push tag `vX.Y.Z` to publish to npm. The tag must match the `package.json` version, and the workflow needs the `NPM_TOKEN` secret.
