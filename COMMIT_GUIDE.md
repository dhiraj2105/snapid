# Commit Guide — Website Redesign

This guide covers only the latest change set: a redesign of the documentation website. The npm package is unchanged and stays at `2.0.0`, so there is **no version bump, no tag, and no npm publish**.

## Commit messages by file

### Website
- `docs/index.html` — `feat(docs): redesign site with live playground, recipes, and FAQ`
- `docs/styles.css` — `style(docs): restyle site in the lime palette with responsive layout and motion`
- `docs/script.js` — `feat(docs): add playground, tabs, section nav, and copy feedback`
- `docs/fonts/*.woff2` — `feat(docs): self-host Schibsted Grotesk and Martian Mono`
- `docs/fonts/OFL-*.txt` — `docs: add font licenses`
- `docs/vendor/snapid/**` — `build(docs): vendor the built package for the playground`

### Tooling
- `scripts/vendor-docs.mjs` — `build: add script that copies dist into docs/vendor`
- `package.json` — `chore: add docs:vendor script`
- `.github/workflows/publish.yml` — `ci: check docs/vendor matches the build`

### Notes
- `changes.md` — `docs: record website redesign`
- `CLAUDE.md` — `docs: describe the docs playground and vendor step`
- `COMMIT_GUIDE.md` — `docs: add commit guide for the website redesign`

## Suggested commits

Commit in two groups:

```text
feat(docs): redesign website with a live playground running the real package
```

```text
chore: add docs vendor step, CI check, and notes for the website redesign
```

## Check, commit, and push

Check everything first:

```bash
npm ci
npm test
npm run build
npm run docs:vendor
git status --short dist docs/vendor   # must not list any modified files
```

To preview the site locally, run `python3 -m http.server 8000 --directory docs` and open http://localhost:8000.

Commit:

```bash
git add docs scripts/vendor-docs.mjs package.json
git commit -m "feat(docs): redesign website with a live playground running the real package"

git add .github/workflows/publish.yml changes.md CLAUDE.md COMMIT_GUIDE.md
git commit -m "chore: add docs vendor step, CI check, and notes for the website redesign"
```

Push:

```bash
git push origin main
```

Pushing `main` runs the tests (including the new `docs/vendor` check) and deploys the site to GitHub Pages, because files in `docs/` changed. Do **not** create a tag: a `v*` tag would try to publish `2.0.0` to npm again and fail.

After the deploy finishes, open https://dhiraj2105.github.io/snapid/ and hard-refresh (Ctrl+Shift+R) to skip the cached old stylesheet.

## Later releases

When `src/` changes, run `npm run build && npm run docs:vendor` before committing so the website playground runs the new code. CI fails if you forget.
