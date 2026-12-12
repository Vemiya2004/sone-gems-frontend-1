import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// A direct visit or refresh needs a real HTML file on GitHub Pages.
const root = "dist/public";
const index = join(root, "index.html");
copyFileSync(index, join(root, "404.html"));
const routes = readFileSync("src/App.tsx", "utf8");
for (const [, route] of routes.matchAll(/<Route\s+path="\/(admin(?:\/[a-z0-9-]+)?)"/g)) {
  const dir = join(root, route);
  mkdirSync(dir, { recursive: true });
  copyFileSync(index, join(dir, "index.html"));
}
