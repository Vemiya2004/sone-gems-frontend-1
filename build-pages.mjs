import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// A direct visit or refresh needs a real HTML file on GitHub Pages.
const root = "dist/public";
const index = join(root, "index.html");
copyFileSync(index, join(root, "404.html"));
const routes = readFileSync("src/App.tsx", "utf8");
for (const [, route] of routes.matchAll(/<Route\s+path="\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)"/g)) {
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

// Only create public product entry points. Prices and availability stay live.
if (process.env.VITE_API_URL === "https://api.sonegems.store") {
  const ids = new Set();
  let pages = 1;
  for (let page = 1; page <= pages; page++) {
    let data;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(`https://api.sonegems.store/api/gems?limit=100&page=${page}`, {
          signal: AbortSignal.timeout(30000),
        });
        if (!response.ok) throw new Error("Catalogue status " + response.status);
        data = await response.json();
        break;
      } catch (error) {
        if (attempt === 2) throw error;
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
    if (!Array.isArray(data.gems) || !Number.isInteger(data.totalPages) || data.totalPages < 0 || data.totalPages > 1000)
      throw new Error("Unexpected catalogue response");
    pages = data.totalPages;
    for (const {id} of data.gems) {
      if (typeof id !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(id)) throw new Error("Invalid product id");
      ids.add(id);
    }
  }
  for (const id of ids) {
    const dir = join(root, "gems", id);
    mkdirSync(dir, {recursive:true});
    copyFileSync(index, join(dir, "index.html"));
  }
  console.log("Public product pages:", ids.size);
}
