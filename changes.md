# Changes

## Previous state

- The package exposed `dist/index.*`, but the build did not generate an `index` entrypoint.
- Random generation mixed Node and browser code and could leave seeded/unseeded buffers in inconsistent states.
- Seeded generation used a weak, runtime-local integer hash.
- Encoding mapped bytes with modulo rather than preserving a fully uniform byte sequence, and timestamp prefixes were not fixed-width.
- Configuration values were not validated.
- The baseline suite included a 1-million-ID collision test that took roughly 28 seconds.
- A standalone `test.js` duplicated package usage but was not included in the build or test structure.
- README and package metadata were only partially aligned with the compiled output.

## Changed

- Added a real package entrypoint at `src/index.ts` and fixed package `main`, `module`, `exports`, and declarations.
- Reworked random generation to use Node `randomFillSync` or Web Crypto, with a clear error when secure randomness is unavailable.
- Replaced seeded randomness with a deterministic, cross-runtime PRNG.
- Added exact `size` handling and fixed-width timestamp prefixes for sortable IDs.
- Added option validation for size, time, alphabet, and seed.
- Added exported defaults and constants for library consumers.
- Replaced the million-ID test with focused behavior, validation, sorting, seed, alphabet, and 10,000-ID uniqueness coverage.
- Removed the redundant root `test.js`.

## Added

- `src/index.ts` with complete package exports.
- `MAX_SIZE`, `DEFAULT_SIZE`, and option documentation.
- Tests for exact lengths, every alphabet, fixed-width timestamp sorting, deterministic seeds, invalid options, and uniqueness.
- Package usage documentation for named and default imports.

## Documentation and cleanup pass

- Removed all commented-out implementation blocks from source configuration and modules.
- Removed obsolete aliases and default exports from low-level utility modules.
- Added module and function documentation to constants, types, public API, random generation, encoding, and timestamp generation.
- Replaced comments with focused explanations of runtime behavior and sortability.
- Replaced the README with installation, API, option, security, runtime, and development documentation.
- Removed the unused benchmark package script and direct publishing/test dependencies.
- Added `examples/basic.mjs` and `examples/README.md` with runnable package usage.
- Added an `npm run example` command.
- Updated the publish workflow to remove outdated test descriptions and publish only after build and test steps.

## Release metadata

- Incremented the package and lockfile version from `1.0.7` to `1.0.8`.

## Version 1.0.9

- Bumped the package and lockfile version to `1.0.9`.
- Updated the documentation site's structured metadata and LLM references to the current release.

## Documentation website

- Added a responsive, dependency-free documentation site in `docs/` with examples, API reference, security notes, light/dark theme toggle, and copy-to-clipboard controls.
- Added SEO metadata, structured data, sitemap, robots file, and LLM/RAG-friendly `llms.txt` references.
- Added a GitHub Actions workflow to deploy `docs/` to GitHub Pages from the `main` branch.
- Linked the npm package homepage and project README to the documentation website.
- Added a compact live npm downloads panel to the quickstart section. It reports the official rolling 30-day count, links to the npm API data, and presents loading and unavailable states without implying an all-time total.

## Version 1.0.10

- Bumped the package and lockfile version to `1.0.10`.
- Updated structured website metadata and LLM references for the current release.

## Documentation website

- Added a responsive, dependency-free documentation site in `docs/` with examples, API reference, security notes, light/dark theme toggle, and copy-to-clipboard controls.
- Added SEO metadata, structured data, sitemap, robots file, and LLM/RAG-friendly `llms.txt` references.
- Added a GitHub Actions workflow to deploy `docs/` to GitHub Pages from the `main` branch.
- Linked the npm package homepage and project README to the documentation website.

## Randomness and runtime fixes

- Removed modulo bias: `snapid()` now uses rejection sampling, so every base58/base62 character is equally likely. Hex output is unchanged.
- Seeded base58/base62 IDs differ from earlier releases because of the new sampling. Seeded hex IDs are unchanged.
- Dropped the top-level `module` import (`createRequire`) that stopped the package loading in browsers and Deno. All runtimes now use `globalThis.crypto.getRandomValues`, and `engines.node` is set to `>=20`.
- Documented the bias of the low-level `encodeBase` utility.
- Removed a commented-out test block.

## 2.0.0 — security hardening (breaking)

- Fixed: `alphabet: "constructor"` (or any inherited property name) passed validation and returned the constant string `"undefined"` for every call. Alphabet names are now checked as own properties everywhere.
- Fixed: exported `ALPHABETS`/`DEFAULTS` could be mutated by any code, changing every ID. All constants are now frozen.
- Default length raised from 10 to 22 (32 for hex) so defaults give at least 128 bits of entropy.
- Seeded generation moved to `seededId(seed, options)`. `snapid({ seed })` now throws, so predictable IDs cannot be produced by accident. `getRandomBytes` no longer accepts a seed. Seeds must be non-empty and at most 4096 characters.
- Unknown option keys and non-object options throw `TypeError`. Options are copied without their prototype, so prototype pollution cannot change defaults.
- Web Crypto is captured at module load so later monkeypatching cannot weaken it. `getRandomBytes` fills buffers larger than 65,536 bytes in chunks.
- Base58/base62 timestamp prefixes widened from 7 to 8 characters. The 7-character base58 prefix would overflow in December 2039 and break sorting. An overflowing or invalid clock now throws.
- CI: least-privilege permissions, actions pinned to commit SHAs, `persist-credentials: false`, `npm ci --ignore-scripts`, `npm audit` and `npm audit signatures`, tests on Node 20/22/24 and pull requests, a check that committed `dist/` matches source, and an `npm` deployment environment for publishing.
- Added Dependabot for npm and GitHub Actions, `SECURITY.md`, and a stricter `.gitignore`.
- Docs site: strict Content Security Policy, inline script moved to `theme.js`, stored theme value validated.
- Updated vulnerable dev dependencies (vitest and its dependencies) via `npm audit fix`.
- README, `llms.txt`, and `llms-full.txt` now include size guidance and explicit instructions for AI assistants.

## Website redesign (package stays at 2.0.0)

- Rebuilt the documentation site on the original snapid palette: lime `#c4f169` on green-tinted neutrals, with a deeper green for readable links and lime highlighting for timestamps. The type is Schibsted Grotesk and Martian Mono, self-hosted with their OFL licences.
- Added a live playground that runs the real package (copied to `docs/vendor/snapid` by `npm run docs:vendor`). It shows bits of randomness, a plain-language safety rating, the odds of a repeat, and the matching code.
- New sections: a comparison with `crypto.randomUUID()` and `Math.random()`, three-step setup with package-manager tabs, use-case recipes, an API reference, a security summary, and an FAQ.
- Navigation highlights the section in view. There is a mobile menu, an R shortcut for a new ID, and copy buttons with confirmation.
- The live npm version and monthly downloads load from the npm APIs.
- Accessibility: keyboard-operable tabs, screen-reader announcements, a skip link, and reduced-motion support. axe reports no violations in light or dark mode.
- The page is about 173 kB uncompressed, including fonts. It uses no frameworks or third-party scripts, and keeps a strict CSP.
- Fixed old copy that still said default IDs are ten characters.
- CI now checks that `docs/vendor` matches the build.

## Author link (package stays at 2.0.0)

- Linked the author's portfolio, https://dhirajkumar.co.in/, from the website footer (name and "About the author"), a `<link rel="author">` tag, the schema.org JSON-LD, the README, and `llms.txt` / `llms-full.txt`.
- The `package.json` author field now includes the portfolio URL. npm shows it from the next published release.
