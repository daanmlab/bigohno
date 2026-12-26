// Copies the public static files into dist/, the folder that the bigohno Worker serves.
// Only the files the page loads go in. Notes, concepts, scripts and agent folders stay out.
// It also writes dist/robots.txt and dist/sitemap.xml, and copies the files in verify/
// (search console verification files) to the site root.
// Run: node scripts/build-dist.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { guess } from "../problems/index.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const SITE = "https://bigohno.dev/";
const PUBLIC = ["index.html", "app.js", "styles.css", "lib", "problems", "vendor", "assets", "p", "daily.html", "theory.html"];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const entry of PUBLIC) {
  const from = path.join(root, entry);
  if (!fs.existsSync(from)) continue;
  fs.cpSync(from, path.join(out, entry), {
    recursive: true,
    filter: (src) => path.basename(src) !== ".DS_Store",
  });
}

// Verification files, for example google<token>.html, serve at /<name>. See docs/seo.md.
const verify = path.join(root, "verify");
const tokens = fs.existsSync(verify) ? fs.readdirSync(verify).filter((f) => /\.(html|xml|txt)$/.test(f)) : [];
for (const f of tokens) fs.copyFileSync(path.join(verify, f), path.join(out, f));

// The public pages: the home page, the theory page, and one page per ladder problem.
// /u/<login> result pages are noindex and stay out. /rewrite has no content of its own.
const pages = ["", "theory", ...guess.map((id) => `p/${id}/`)];
for (const p of pages.slice(2)) if (!fs.existsSync(path.join(out, p, "index.html"))) throw new Error(`sitemap: dist/${p} has no index.html; run scripts/share-pages.mjs`);
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *
Disallow: /api/
Disallow: /auth/

Sitemap: ${SITE}sitemap.xml
`);

console.log(`dist/ written: ${PUBLIC.filter((e) => fs.existsSync(path.join(root, e))).join(", ")}, robots.txt, sitemap.xml (${pages.length} pages)${tokens.length ? `, ${tokens.join(", ")}` : ""}`);
