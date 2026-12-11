// Copies only the public website files into ./dist for deployment.
// Keeps tools/, apps-script/, README, config and git files off the live site.
import { cpSync, rmSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

// every top-level .html page, plus the assets folder
const pages = readdirSync(root).filter(f => f.endsWith(".html"));
for (const f of pages) cpSync(join(root, f), join(dist, f));
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
// robots.txt (asks AI crawlers to stay away; search engines stay allowed)
cpSync(join(root, "robots.txt"), join(dist, "robots.txt"));

let count = 0, bytes = 0;
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f), s = statSync(p);
    if (s.isDirectory()) walk(p); else { count++; bytes += s.size; }
  }
})(dist);
console.log(`dist/ ready: ${pages.length} pages, ${count} files, ${(bytes / 1048576).toFixed(1)} MB`);
