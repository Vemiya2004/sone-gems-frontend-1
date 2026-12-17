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

const stones = JSON.parse(readFileSync("src/stones.json","utf8"));
const escapeHTML = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const guide = readFileSync(index,"utf8")
  .replace(/<title>.*?<\/title>/, '<title>Gemstones A–Z | Sone Gems</title><link rel="canonical" href="https://sonegems.store/educational/">')
  .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Explore gemstones by name, with photos, mineral descriptions and references.">')
  .replace(/<div id="root">.*?<\/div>/s, () => '<div id="root"><h1>Gemstones A–Z</h1><p>Wikipedia contributors · CC BY-SA 4.0</p>'+stones.map(s=>'<p><a href="'+escapeHTML(s.url)+'">'+escapeHTML(s.name)+'</a> — '+escapeHTML(s.detail)+'</p>').join("")+'</div>');
mkdirSync(join(root,"educational"),{recursive:true});
const {writeFileSync}=await import("node:fs");
writeFileSync(join(root,"educational/index.html"),guide);
