# Commit Guide — 2.0.0 Security Hardening

This guide covers only the latest change set: the security hardening that ships as `2.0.0`. It is a major version because the default length, the seed API, the timestamp width, and the minimum Node.js version all changed.

## Commit messages by file

### Library source and build output
- `src/utils/validate.ts` — `feat: add shared option, alphabet, and size validation`
- `src/constants.ts` — `feat!: freeze constants and raise default size to 128 bits`
- `src/types.ts` — `feat!: drop seed from SnapIdOptions and add SeededIdOptions`
- `src/snapid.ts` — `feat!: move seeded generation to seededId and reject unknown options`
- `src/utils/random.ts` — `fix: capture Web Crypto at load and chunk large requests`
- `src/utils/encode.ts` — `fix: reject inherited alphabet names and add unbiased sampling`
- `src/utils/time.ts` — `fix!: widen base58/base62 timestamp prefix to 8 characters`
- `src/index.ts` — `feat: export seededId and new constants`
- `dist/**` — `build: regenerate dist for 2.0.0`

### Tests
- `tests/snapid.test.ts` — `test: cover validation, tamper resistance, bias, and seeded IDs`

### CI and repository
- `.github/workflows/publish.yml` — `ci: pin actions, least-privilege permissions, audit and dist checks`
- `.github/workflows/pages.yml` — `ci: pin pages actions and drop persisted credentials`
- `.github/dependabot.yml` — `ci: add Dependabot for npm and GitHub Actions`
- `.gitignore` — `chore: ignore env files, npmrc, and package tarballs`
- `package.json` — `chore!: release 2.0.0, require Node.js 20+, mark side-effect free`
- `package-lock.json` — `chore: update dev dependencies and sync lockfile to 2.0.0`

### Documentation
- `SECURITY.md` — `docs: add security policy and reporting process`
- `README.md` — `docs: document security model, size guidance, and 2.x upgrade`
- `docs/index.html` — `docs: add CSP and update site for 2.0.0`
- `docs/theme.js` — `refactor: move inline theme script to a file for CSP`
- `docs/llms.txt` — `docs: update LLM index for 2.0.0 with AI guidance`
- `docs/llms-full.txt` — `docs: rewrite full LLM reference for 2.0.0`
- `examples/basic.mjs`, `examples/README.md` — `docs: update examples for seededId and 128-bit defaults`
- `changes.md` — `docs: record 2.0.0 security hardening`
- `CLAUDE.md` — `docs: add project guide for AI assistants`
- `COMMIT_GUIDE.md` — `docs: add commit and release instructions for 2.0.0`

## Suggested commits

Commit in four groups so each step builds and tests on its own:

```text
feat!: harden ID generation and release 2.0.0

BREAKING CHANGE: default size is 22 (32 for hex); seed moved from snapid() to
seededId(); base58/base62 timestamp prefixes are 8 characters; Node.js 20+ required.
```

```text
ci: harden workflows, pin actions, and add Dependabot
```

```text
docs: document 2.0.0 security model and add CSP to docs site
```

```text
docs: add project guide, security policy, and 2.0.0 commit guide
```

## Test, commit, push, and publish

Check everything first:

```bash
npm ci
npm test
npm run build
npm run example
```

Commit:

```bash
git add src dist tests package.json package-lock.json
git commit -m "feat!: harden ID generation and release 2.0.0" \
  -m "BREAKING CHANGE: default size is 22 (32 for hex); seed moved from snapid() to seededId(); base58/base62 timestamp prefixes are 8 characters; Node.js 20+ required."

git add .github .gitignore
git commit -m "ci: harden workflows, pin actions, and add Dependabot"

git add README.md docs examples changes.md
git commit -m "docs: document 2.0.0 security model and add CSP to docs site"

git add CLAUDE.md SECURITY.md COMMIT_GUIDE.md
git commit -m "docs: add project guide, security policy, and 2.0.0 commit guide"
```

Push `main` first. Wait until the **Build, Test, and Publish Snapid** workflow passes on GitHub before tagging:

```bash
git push origin main
```

Then tag to publish to npm:

```bash
git tag v2.0.0
git push origin v2.0.0
```

Pushing `main` runs the tests and deploys the documentation site. Pushing `v2.0.0` runs the tests again and then publishes to npm with provenance. Publishing uses the `NPM_TOKEN` repository secret and the `npm` environment, which GitHub creates on the first run if it does not exist. The workflow checks that the tag matches the `package.json` version.

If publishing fails after the tag is pushed, fix the problem, then move the tag:

```bash
git tag -d v2.0.0
git push origin :refs/tags/v2.0.0
# fix, commit, push main, then tag and push again
```

After publishing, check https://www.npmjs.com/package/snapid shows `2.0.0` with a provenance badge.
