# Commit Guide — Author Link

This guide covers only the latest change set: links to the author's portfolio (https://dhirajkumar.co.in/). The npm package is unchanged and stays at `2.0.0`, so there is **no version bump, no tag, and no npm publish**.

## Commit messages by file

- `docs/index.html` — `feat(docs): link author portfolio in footer and structured data`
- `docs/styles.css` — `style(docs): style the footer author link`
- `docs/llms.txt`, `docs/llms-full.txt` — `docs: add author link to LLM docs`
- `README.md` — `docs: add author section`
- `package.json` — `chore: add author URL to package metadata`
- `changes.md` — `docs: record author link`
- `COMMIT_GUIDE.md` — `docs: add commit guide for the author link`

## Suggested commit

```text
docs: link author portfolio from the website, README, and package metadata
```

## Check, commit, and push

```bash
npm test
git add docs/index.html docs/styles.css docs/llms.txt docs/llms-full.txt README.md package.json changes.md COMMIT_GUIDE.md
git commit -m "docs: link author portfolio from the website, README, and package metadata"
git push origin main
```

Pushing `main` runs CI and redeploys the website. Do **not** create a tag: `2.0.0` is already on npm.

The `package.json` author URL appears on npm only with the next real release, because npm shows the metadata of the published version.
