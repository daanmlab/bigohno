// Copies the public static files into dist/, the folder that the bigohno Worker serves.
// Only the files the page loads go in. Notes, concepts, scripts and agent folders stay out.
// Run: node scripts/build-dist.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const PUBLIC = ["index.html", "app.js", "styles.css", "lib", "problems", "vendor", "assets", "p", "theory.html"];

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
console.log(`dist/ written: ${PUBLIC.filter((e) => fs.existsSync(path.join(root, e))).join(", ")}`);
