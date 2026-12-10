// The share layer for link previews. It writes:
// 1. the og:/twitter: block in index.html, between the share:start and share:end comments;
// 2. one small page per ladder problem at p/<id>/index.html, with its own title and
//    description, that sends a visitor on to #/guess/<id>.
// Crawlers ignore the part after #, so a per-problem preview needs a real path.
// Run after you change SITE_URL or the problem list: node scripts/share-pages.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { guess } from "../problems/index.js";

// The one place the public address lives. Change it when the site moves to its own domain.
export const SITE_URL = "https://carload-garment-durably.ngrok-free.dev/";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const IMAGE = SITE_URL + "assets/og.png";
const IMAGE_ALT = "A recursive sum function in white monospace on near-black, with red carets under the slice call and the note: slice(1) copies n−1 elements.";

function meta({ title, description, url, indent = "  " }) {
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Complexity Trainer">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(IMAGE)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(IMAGE_ALT)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(IMAGE)}">`,
    `<meta name="twitter:image:alt" content="${esc(IMAGE_ALT)}">`,
  ].map((l) => indent + l).join("\n");
}

// 1. index.html
const indexPath = path.join(root, "index.html");
const index = fs.readFileSync(indexPath, "utf8");
const block = meta({
  title: "Complexity Trainer: read the cost off the code",
  description: "Name the time and space complexity of a function. A miss prints compiler-style carets under the costly lines, then a seven-rung ladder trains the eye.",
  url: SITE_URL,
});
const re = /(<!-- share:start[^>]*-->\n)[\s\S]*?(\n\s*<!-- share:end -->)/;
if (!re.test(index)) throw new Error("index.html has no share:start / share:end block");
fs.writeFileSync(indexPath, index.replace(re, `$1${block}$2`));

// 2. p/<id>/index.html
fs.rmSync(path.join(root, "p"), { recursive: true, force: true });
for (const id of guess) {
  const p = (await import(`../problems/guess/${id}.js`)).default;
  const target = `../../#/guess/${id}`;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}: name its cost · Complexity Trainer</title>
  <meta name="description" content="${esc(`${p.title}, ${p.difficulty}. Read the function and name its time and space complexity.`)}">
  <meta name="theme-color" content="#0b0c0f">
${meta({
    title: `${p.title}: can you name its time and space cost?`,
    description: `A ${p.difficulty} function. Pick the time and space class; a miss prints carets under the costly lines.`,
    url: `${SITE_URL}p/${id}/`,
  })}
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
  <style>html{background:#0b0c0f;color:#f2f3f5;font:15px/1.55 ui-monospace,Menlo,monospace}body{margin:40px 16px}a{color:inherit}</style>
  <script>location.replace(${JSON.stringify(target)});</script>
</head>
<body>
  <p><a href="${target}">Open ${esc(p.title)}</a></p>
</body>
</html>
`;
  fs.mkdirSync(path.join(root, "p", id), { recursive: true });
  fs.writeFileSync(path.join(root, "p", id, "index.html"), html);
}
console.log(`share block written to index.html; ${guess.length} problem pages in p/`);
