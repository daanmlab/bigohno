// The share layer for link previews. It writes:
// 1. the og:/twitter: block in index.html, between the share:start and share:end comments;
// 2. one copy of the app page per ladder problem at p/<id>/index.html, with its own title,
//    description and preview tags. The app opens /p/<id>/ as that problem on its own.
// 3. theory.html, the /theory reference, through scripts/theory-page.mjs.
// Run after you change SITE_URL or the problem list: node scripts/share-pages.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { guess } from "../problems/index.js";

// The one place the public address lives: the custom domain of the bigohno Worker.
export const SITE_URL = "https://bigohno.dev/";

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
  description: "Name the time and space complexity of a function. A miss prints compiler-style carets under the costly lines and shows why.",
  url: SITE_URL,
});
const re = /(<!-- share:start[^>]*-->\n)[\s\S]*?(\n\s*<!-- share:end -->)/;
if (!re.test(index)) throw new Error("index.html has no share:start / share:end block");
fs.writeFileSync(indexPath, index.replace(re, `$1${block}$2`));

// 2. p/<id>/index.html: the app page itself, with this problem's title and preview tags.
// The app reads /p/<id>/ as "this problem on its own", so a shared link needs no redirect.
const app = fs.readFileSync(indexPath, "utf8");
fs.rmSync(path.join(root, "p"), { recursive: true, force: true });
for (const id of guess) {
  const p = (await import(`../problems/guess/${id}.js`)).default;
  const html = app
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}: name its cost · Complexity Trainer</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(`${p.title}, ${p.difficulty}. Read the function and name its time and space complexity.`)}">`)
    .replace(re, `$1${meta({
      title: `${p.title}: can you name its time and space cost?`,
      description: `A ${p.difficulty} function. Pick the time and space class; a miss prints carets under the costly lines.`,
      url: `${SITE_URL}p/${id}/`,
    })}$2`);
  fs.mkdirSync(path.join(root, "p", id), { recursive: true });
  fs.writeFileSync(path.join(root, "p", id, "index.html"), html);
}
console.log(`share block written to index.html; ${guess.length} problem pages in p/`);
await import("./theory-page.mjs");
