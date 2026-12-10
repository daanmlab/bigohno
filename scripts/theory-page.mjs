// Writes theory.html: the /theory reference for reading complexity off code.
// The content lives here as data. The growth curves come from lib/complexity.js, the same
// curves as the choices in the app. scripts/share-pages.mjs runs this file.
// Run on its own: node scripts/theory-page.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { html as cx, curvePoints } from "../lib/complexity.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://bigohno.dev/";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The Grey Syntax Rule: keywords dim, strings take the warm tint, comments quiet, the rest ink.
const WORDS = "function|return|if|else|for|while|const|let|var|of|in|new";
const TOKEN = new RegExp(`(//.*$|"[^"]*"|'[^']*'|\\b(?:${WORDS})\\b)`);
function highlight(line) {
  return line.split(TOKEN).map((part, i) => {
    if (!part) return "";
    if (i % 2 === 0) return esc(part);
    if (part.startsWith("//")) return `<span class="tok-comment">${esc(part)}</span>`;
    if (/^["']/.test(part)) return `<span class="tok-string">${esc(part)}</span>`;
    return `<span class="tok-keyword">${esc(part)}</span>`;
  }).join("");
}
const code = (src) => `<div class="code ex">${src.split("\n").map((l, i) =>
  `<div class="row" style="--ind:${l.match(/^ */)[0].length}"><span class="no" aria-hidden="true">${i + 1}</span><span class="src">${highlight(l) || " "}</span></div>`).join("")}</div>`;
const curve = (id) => `<svg class="curve" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><path d="${curvePoints(id, 120, 30, null)}"/></svg>`;
// Inline code in prose: `x` becomes <code>x</code>.
const md = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

// ---------- 1. the classes ----------
const CLASSES = [
  { id: "1", at: "1", shape: "Fixed work. No loop or call depth depends on n.", src: `function last(a) {
  return a[a.length - 1];
}` },
  { id: "logn", at: "10", shape: "The counter halves or doubles each pass. Binary search.", src: `let steps = 0;
for (let i = 1; i < n; i *= 2) {
  steps++;
}` },
  { id: "sqrtn", at: "32", shape: "The loop stops when `i * i > n`. Trial division.", src: `for (let d = 2; d * d <= n; d++) {
  if (n % d === 0) return false;
}
return true;` },
  { id: "n", at: "1,000", shape: "One pass over the input, constant work per element.", src: `let total = 0;
for (const x of nums) {
  total += x;
}` },
  { id: "nlogn", at: "10,000", shape: "n passes of a log n loop. `a.sort()`, merge sort.", src: `for (let i = 0; i < n; i++) {
  for (let j = 1; j < n; j *= 2) {
    ticks++;
  }
}` },
  { id: "n2", at: "10⁶", shape: "Two nested loops over the input. `j < i` still counts: n²/2.", src: `for (let i = 0; i < n; i++) {
  for (let j = 0; j < i; j++) {
    if (a[i] === a[j]) return true;
  }
}` },
  { id: "n3", at: "10⁹", shape: "Three nested loops over the input. Matrix product.", src: `for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++)
    for (let k = 0; k < n; k++)
      c[i][j] += a[i][k] * b[k][j];` },
  { id: "2n", at: "10³⁰¹", shape: "Two calls per call, depth n. No memo.", src: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}` },
  { id: "n2n", at: "10³⁰⁴", shape: "2ⁿ results, up to n work to build each. All subsets.", src: `const out = [[]];
for (const x of items) {
  const size = out.length;
  for (let i = 0; i < size; i++) {
    out.push([...out[i], x]);
  }
}` },
];

// ---------- 2. reading time ----------
const RULES = [
  { rule: "Nested loops multiply.", src: `for (let i = 0; i < n; i++)
  for (let j = 0; j < m; j++) work();`, cost: "n·m" },
  { rule: "Steps in a row add.", src: `for (const x of a) work();
for (const y of b) work();`, cost: "n + m" },
  { rule: "Drop constant factors.", src: `for (let i = 0; i < 3 * n; i += 2) work();`, cost: "n" },
  { rule: "Keep the top term.", src: `// n² + n + 1 steps`, cost: "n2" },
  { rule: "Halve or double: log n.", src: `while (lo <= hi) {
  const mid = (lo + hi) >> 1;
  if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
}`, cost: "logn" },
  { rule: "Inner bound moves: add the passes.", src: `for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++) work();
// (n−1) + (n−2) + … + 1 = n(n−1)/2`, cost: "n2" },
  { rule: "Built-ins are loops.", src: `for (const x of a)
  if (!seen.includes(x)) seen.push(x);`, cost: "n2" },
  { rule: "Two inputs, two letters.", src: `for (const x of a)
  for (const y of b) work();`, cost: "n·m" },
];

// Recursion: total = calls × work per call. Calls = branches ^ depth.
const RECURSION = [
  { call: "f(n − 1)", calls: "n", per: "1", total: "n" },
  { call: "f(n / 2)", calls: "log n", per: "1", total: "logn" },
  { call: "f(n − 1) + f(n − 1)", calls: "2ⁿ", per: "1", total: "2n" },
  { call: "f(n / 2) + f(n / 2), merge O(n)", calls: "2n − 1", per: "n per level, log n levels", total: "nlogn" },
  { call: "f(rest.slice(1))", calls: "n", per: "n (the copy)", total: "n2" },
];

// ---------- 3. space ----------
const SPACE = [
  { rule: "Call stack: the deepest chain, not the total calls.", src: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2); // 2ⁿ calls, depth n
}`, cost: "n" },
  { rule: "A copy costs its length.", src: `const rest = a.slice(1);   // n
const both = [...a, ...b];  // n + m
const big = a.map(f);       // n`, cost: "n" },
  { rule: "Copies held by live frames add up.", src: `function sum(a) {
  if (a.length === 0) return 0;
  return a[0] + sum(a.slice(1));
}`, cost: "n2" },
  { rule: "Auxiliary structures: one slot per key.", src: `const seen = new Set();
const memo = new Map();
for (const x of a) seen.add(x);`, cost: "n" },
  { rule: "The output counts.", src: `const out = [];
for (const x of a) out.push(x * 2);
return out;`, cost: "n" },
  { rule: "Two indexes, no copy.", src: `let i = 0, j = a.length - 1;
while (i < j) {
  [a[i], a[j]] = [a[j], a[i]];
  i++; j--;
}`, cost: "1" },
];

// ---------- 4. traps ----------
const TRAPS = [
  { call: "a.slice(i)  [...a]  a.concat(b)", time: "n", space: "n", note: "Copies. In recursion, every frame holds one." },
  { call: "a.includes(x)  a.indexOf(x)  a.find(f)", time: "n", space: "1", note: "Linear scan. Inside a loop over a: O(n²)." },
  { call: "a.shift()  a.unshift(x)  a.splice(0, 1)", time: "n", space: "1", note: "Moves every later element. Use an index." },
  { call: "s += c  in a loop", time: "n2", space: "n", note: "Strings are immutable. Count a copy per step; join an array instead." },
  { call: 's.split("")  .reverse()  .join("")', time: "n", space: "n", note: "Each builds a new n-sized value." },
  { call: "a.map(f)  a.filter(f)  Object.keys(o)", time: "n", space: "n", note: "A pass and a new array." },
  { call: "Math.max(...a)", time: "n", space: "n", note: "The spread builds an argument list." },
  { call: "a.sort(cmp)", time: "nlogn", space: "n", note: "Not O(n). In place, but the engine may allocate." },
  { call: "a.push(x)  a.pop()", time: "1", space: "1", note: "Amortised O(1). A resize copies, but rarely: n pushes cost O(n) total." },
  { call: "set.has(x)  map.get(k)  o[k]", time: "1", space: "1", note: "Average O(1). The swap that fixes most O(n²) scans." },
];

// Cost text: a class id prints as its label; anything else prints as O(text).
const O = (c) => (["1", "logn", "sqrtn", "n", "nlogn", "n2", "n3", "2n", "n2n"].includes(c) ? cx(c) : `O(${c.replace(/\b([nm])\b/g, "<i>$1</i>")})`);

const toc = [["classes", "classes"], ["time", "reading time"], ["recursion", "recursion"], ["space", "space"], ["traps", "traps"]];

const body = `  <a class="skip" href="#main">Skip to the reference</a>
  <header class="status">
    <a class="brand" href="/"><b>complexity</b> <span>trainer</span></a>
    <nav class="paths" aria-label="Drills">
      <a href="/" data-path="ladder">ladder</a>
      <a href="/rewrite" data-path="change"><span class="lw">rewrite</span><span class="rw"> drill</span></a>
      <a href="/theory" data-path="theory" aria-current="page">theory</a>
    </nav>
  </header>
  <main id="main" tabindex="-1">
    <article class="theory">
      <header class="th-head">
        <h1 class="title"><b>theory</b> · reading cost off code</h1>
        <nav class="toc" aria-label="Sections">${toc.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}</nav>
      </header>

      <section id="classes" aria-labelledby="h-classes">
        <h2 id="h-classes">classes <span>slowest growth first · steps at n = 1,000</span></h2>
        <ol class="cls">
${CLASSES.map((c) => `          <li>
            <div class="cls-key"><b>${cx(c.id)}</b>${curve(c.id)}<span class="at">≈ ${c.at}</span></div>
            <div class="cls-body"><p>${md(c.shape)}</p>${code(c.src)}</div>
          </li>`).join("\n")}
        </ol>
      </section>

      <section id="time" aria-labelledby="h-time">
        <h2 id="h-time">reading time <span>count how often the innermost line runs</span></h2>
        <ol class="rules">
${RULES.map((r) => `          <li><h3>${md(r.rule)}</h3>${code(r.src)}<p class="cost">${O(r.cost)}</p></li>`).join("\n")}
        </ol>
      </section>

      <section id="recursion" aria-labelledby="h-recursion">
        <h2 id="h-recursion">recursion <span>calls × work per call · calls = branches<sup>depth</sup></span></h2>
        <table class="grid rec">
          <thead><tr><th scope="col">each call makes</th><th scope="col">calls</th><th scope="col">work per call</th><th scope="col">time</th></tr></thead>
          <tbody>
${RECURSION.map((r) => `            <tr><th scope="row"><code>${esc(r.call)}</code></th><td data-k="calls">${esc(r.calls)}</td><td data-k="per call">${esc(r.per)}</td><td class="cost">${O(r.total)}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </section>

      <section id="space" aria-labelledby="h-space">
        <h2 id="h-space">space <span>the most memory alive at one moment</span></h2>
        <ol class="rules">
${SPACE.map((r) => `          <li><h3>${md(r.rule)}</h3>${code(r.src)}<p class="cost">${O(r.cost)}</p></li>`).join("\n")}
        </ol>
      </section>

      <section id="traps" aria-labelledby="h-traps">
        <h2 id="h-traps">traps <span>one line that hides a loop or a copy</span></h2>
        <table class="grid traps">
          <thead><tr><th scope="col">call</th><th scope="col">time</th><th scope="col">space</th><th scope="col">note</th></tr></thead>
          <tbody>
${TRAPS.map((t) => `            <tr><th scope="row"><code>${esc(t.call).replace(/  /g, "</code> <code>")}</code></th><td data-k="time" class="cost">${O(t.time)}</td><td data-k="space" class="cost">${O(t.space)}</td><td class="note">${md(t.note)}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </section>

      <p class="th-end"><a class="btn" href="/">Back to the ladder</a></p>
    </article>
  </main>
  <footer class="account" id="account" aria-label="Account"></footer>
  <script type="module">
    import { fetchMe, renderAccount } from "/lib/account.js";
    fetchMe().then((me) => renderAccount(document.getElementById("account"), me));
  </script>`;

const title = "Theory: reading complexity off code";
const description = "Each growth class with the code shape that makes it, the rules for reading time and space, and the built-ins that hide a loop or a copy.";
const image = SITE + "assets/og.png";
const alt = "A recursive sum function in white monospace on near-black, with red carets under the slice call and the note: slice(1) copies n−1 elements.";
const url = SITE + "theory";

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- Written by scripts/theory-page.mjs; edit there. -->
  <title>Theory · Complexity Trainer</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#0b0c0f">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Complexity Trainer">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${esc(alt)}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>
<body class="has-acct theory-page">
${body}
</body>
</html>
`;

fs.writeFileSync(path.join(root, "theory.html"), page);
console.log("theory.html written");
