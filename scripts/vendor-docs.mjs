// Copy the built library into docs/vendor/snapid so the website playground runs the real package.
// Run after `npm run build`. CI fails if the committed copy differs from the build.
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "dist");
const to = join(root, "docs", "vendor", "snapid");

rmSync(to, { recursive: true, force: true });

function copyJs(dir) {
  for (const entry of readdirSync(join(from, dir), { withFileTypes: true })) {
    const rel = join(dir, entry.name);
    if (entry.isDirectory()) copyJs(rel);
    else if (entry.name.endsWith(".js")) {
      mkdirSync(join(to, dir), { recursive: true });
      cpSync(join(from, rel), join(to, rel));
    }
  }
}

copyJs("");
console.log("Copied dist/*.js to docs/vendor/snapid");
