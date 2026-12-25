// Writes theory.html: the /theory reference for reading complexity off code.
// The content lives here as data. The growth curves come from lib/complexity.js, the same
// curves as the choices in the app. scripts/share-pages.mjs runs this file.
// Run on its own: node scripts/theory-page.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { html as cx, curvePoints } from "../lib/complexity.js";
import { SITE, AUTHOR, esc, highlight, ANCHOR, jsonLd } from "./html.mjs";
import { guess } from "../problems/index.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// The languages, in toggle order. The page renders every example in each of them; CSS shows the
// one in <html data-code>, which the shared "lang" setting of the app picks (key ct2:lang).
const LANGS = [["js", "JS", "JS"], ["python", "Python", "Py"], ["c", "C", "C"]];
const block = (src, lang) => `<div class="code ex" data-code="${lang}">${src.split("\n").map((l, i) =>
  `<div class="row" style="--ind:${l.match(/^ */)[0].length}"><span class="no" aria-hidden="true">${i + 1}</span><span class="src">${highlight(l, lang) || " "}</span></div>`).join("")}</div>`;
const code = (src) => LANGS.map(([l]) => block(src[l], l)).join("");
// Text that differs per language: a string is the same in all three; an object holds one each.
const each = (v, render) => (typeof v === "string" ? render(v) : LANGS.map(([l]) => `<span data-code="${l}">${render(v[l])}</span>`).join(""));
const curve = (id) => `<svg class="curve" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><path d="${curvePoints(id, 120, 30, null)}"/></svg>`;
// Inline code in prose: `x` becomes <code>x</code>.
const md = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

// ---------- 1. the classes ----------
const CLASSES = [
  { id: "1", at: "1", shape: "Fixed work. No loop or call depth depends on n.", src: {
    js: `function last(a) {
  return a[a.length - 1];
}`,
    python: `def last(a):
    return a[-1]`,
    c: `int last(const int *a, int n) {
  return a[n - 1];
}` } },
  { id: "logn", at: "10", shape: "The counter halves or doubles each pass. Binary search.", src: {
    js: `let steps = 0;
for (let i = 1; i < n; i *= 2) {
  steps++;
}`,
    python: `steps, i = 0, 1
while i < n:
    i *= 2
    steps += 1`,
    c: `int steps = 0;
for (long i = 1; i < n; i *= 2) {
  steps++;
}` } },
  { id: "sqrtn", at: "32", shape: "The loop stops when `d * d > n`. Trial division.", src: {
    js: `for (let d = 2; d * d <= n; d++) {
  if (n % d === 0) return false;
}
return true;`,
    python: `d = 2
while d * d <= n:
    if n % d == 0:
        return False
    d += 1
return True`,
    c: `for (long d = 2; d * d <= n; d++) {
  if (n % d == 0) return false;
}
return true;` } },
  { id: "n", at: "1,000", shape: "One pass over the input, constant work per element.", src: {
    js: `let total = 0;
for (const x of nums) {
  total += x;
}`,
    python: `total = 0
for x in nums:
    total += x`,
    c: `long total = 0;
for (int i = 0; i < n; i++) {
  total += nums[i];
}` } },
  { id: "nlogn", at: "10,000", shape: { js: "n passes of a log n loop. `a.sort()`, merge sort.", python: "n passes of a log n loop. `sorted(a)`, merge sort.", c: "n passes of a log n loop. `qsort`, merge sort." }, src: {
    js: `for (let i = 0; i < n; i++) {
  for (let j = 1; j < n; j *= 2) {
    ticks++;
  }
}`,
    python: `for i in range(n):
    j = 1
    while j < n:
        ticks += 1
        j *= 2`,
    c: `for (int i = 0; i < n; i++) {
  for (long j = 1; j < n; j *= 2) {
    ticks++;
  }
}` } },
  { id: "n2", at: "10⁶", shape: "Two nested loops over the input. `j < i` still counts: n²/2.", src: {
    js: `for (let i = 0; i < n; i++) {
  for (let j = 0; j < i; j++) {
    if (a[i] === a[j]) return true;
  }
}`,
    python: `for i in range(n):
    for j in range(i):
        if a[i] == a[j]:
            return True`,
    c: `for (int i = 0; i < n; i++) {
  for (int j = 0; j < i; j++) {
    if (a[i] == a[j]) return true;
  }
}` } },
  { id: "n3", at: "10⁹", shape: "Three nested loops over the input. Matrix product.", src: {
    js: `for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++)
    for (let k = 0; k < n; k++)
      c[i][j] += a[i][k] * b[k][j];`,
    python: `for i in range(n):
    for j in range(n):
        for k in range(n):
            c[i][j] += a[i][k] * b[k][j]`,
    c: `for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++)
    for (int k = 0; k < n; k++)
      c[i][j] += a[i][k] * b[k][j];` } },
  { id: "2n", at: "10³⁰¹", shape: "Two calls per call, depth n. No memo.", src: {
    js: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}`,
    python: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
    c: `long fib(int n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}` } },
  { id: "n2n", at: "10³⁰⁴", shape: "2ⁿ results, up to n work to build each. All subsets.", src: {
    js: `const out = [[]];
for (const x of items) {
  const size = out.length;
  for (let i = 0; i < size; i++) {
    out.push([...out[i], x]);
  }
}`,
    python: `out = [[]]
for x in items:
    for i in range(len(out)):
        out.append(out[i] + [x])`,
    c: `for (long mask = 0; mask < 1L << n; mask++) {
  for (int i = 0; i < n; i++)
    if (mask & 1L << i) printf("%d ", items[i]);
  putchar('\n');
}` } },
];

// ---------- 2. reading time ----------
const RULES = [
  { rule: "Nested loops multiply.", src: {
    js: `for (let i = 0; i < n; i++)
  for (let j = 0; j < m; j++) work();`,
    python: `for i in range(n):
    for j in range(m): work()`,
    c: `for (int i = 0; i < n; i++)
  for (int j = 0; j < m; j++) work();` }, cost: "n·m" },
  { rule: "Steps in a row add.", src: {
    js: `for (const x of a) work();
for (const y of b) work();`,
    python: `for x in a: work()
for y in b: work()`,
    c: `for (int i = 0; i < n; i++) work();
for (int j = 0; j < m; j++) work();` }, cost: "n + m" },
  { rule: "Drop constant factors.", src: {
    js: `for (let i = 0; i < 3 * n; i += 2) work();`,
    python: `for i in range(0, 3 * n, 2): work()`,
    c: `for (int i = 0; i < 3 * n; i += 2) work();` }, cost: "n" },
  { rule: "Keep the top term.", src: { js: `// n² + n + 1 steps`, python: `# n² + n + 1 steps`, c: `// n² + n + 1 steps` }, cost: "n2" },
  { rule: "Halve or double: log n.", src: {
    js: `while (lo <= hi) {
  const mid = (lo + hi) >> 1;
  if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
}`,
    python: `while lo <= hi:
    mid = (lo + hi) // 2
    if a[mid] < x: lo = mid + 1
    else: hi = mid - 1`,
    c: `while (lo <= hi) {
  int mid = lo + (hi - lo) / 2;
  if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
}` }, cost: "logn" },
  { rule: "Inner bound moves: add the passes.", src: {
    js: `for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++) work();
// (n−1) + (n−2) + … + 1 = n(n−1)/2`,
    python: `for i in range(n):
    for j in range(i + 1, n): work()
# (n−1) + (n−2) + … + 1 = n(n−1)/2`,
    c: `for (int i = 0; i < n; i++)
  for (int j = i + 1; j < n; j++) work();
// (n−1) + (n−2) + … + 1 = n(n−1)/2` }, cost: "n2" },
  { rule: { js: "Built-ins are loops.", python: "Built-ins are loops.", c: "Library calls are loops." }, src: {
    js: `for (const x of a)
  if (!seen.includes(x)) seen.push(x);`,
    python: `for x in a:
    if x not in seen: seen.append(x)`,
    c: `for (size_t i = 0; i < strlen(s); i++)
  if (s[i] == ' ') spaces++;` }, cost: "n2" },
  { rule: "Two inputs, two letters.", src: {
    js: `for (const x of a)
  for (const y of b) work();`,
    python: `for x in a:
    for y in b: work()`,
    c: `for (int i = 0; i < n; i++)
  for (int j = 0; j < m; j++) work();` }, cost: "n·m" },
];

// Recursion: total = calls × work per call. Calls = branches ^ depth.
// A row with "only" shows in that language alone.
const RECURSION = [
  { call: "f(n − 1)", calls: "n", per: "1", total: "n" },
  { call: "f(n / 2)", calls: "log n", per: "1", total: "logn" },
  { call: "f(n − 1) + f(n − 1)", calls: "2ⁿ", per: "1", total: "2n" },
  { call: "f(n / 2) + f(n / 2), merge O(n)", calls: "2n − 1", per: "n per level, log n levels", total: "nlogn" },
  { call: { js: "f(rest.slice(1))", python: "f(rest[1:])", c: "memcpy the rest, f(rest, n − 1)" }, calls: "n", per: "n (the copy)", total: "n2" },
  { only: "c", call: "f(a + 1, n − 1)", calls: "n", per: "1 (a pointer, no copy)", total: "n" },
];

// ---------- 3. space ----------
const SPACE = [
  { rule: "Call stack: the deepest chain, not the total calls.", src: {
    js: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2); // 2ⁿ calls, depth n
}`,
    python: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)  # 2ⁿ calls, depth n`,
    c: `long fib(int n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2); // 2ⁿ calls, depth n
}` }, cost: "n" },
  { rule: "A copy costs its length.", src: {
    js: `const rest = a.slice(1);   // n
const both = [...a, ...b];  // n + m
const big = a.map(f);       // n`,
    python: `rest = a[1:]             # n
both = a + b             # n + m
big = [f(x) for x in a]  # n`,
    c: `int *copy = malloc(n * sizeof *copy);  // n
memcpy(copy, a, n * sizeof *copy);
const int *rest = a + 1;               // 1: a pointer` }, cost: "n" },
  { rule: "Copies held by live frames add up.", src: {
    js: `function sum(a) {
  if (a.length === 0) return 0;
  return a[0] + sum(a.slice(1));
}`,
    python: `def total(a):
    if not a:
        return 0
    return a[0] + total(a[1:])`,
    c: `long sum(const int *a, int n) {
  if (n == 0) return 0;
  int *rest = malloc((n - 1) * sizeof *rest);
  memcpy(rest, a + 1, (n - 1) * sizeof *rest);
  long s = a[0] + sum(rest, n - 1);
  free(rest);
  return s;
}` }, cost: "n2" },
  { rule: "Auxiliary structures: one slot per key.", src: {
    js: `const seen = new Set();
const memo = new Map();
for (const x of a) seen.add(x);`,
    python: `seen = set()
memo = {}
for x in a: seen.add(x)`,
    c: `long *memo = calloc(n + 1, sizeof *memo);
int *seen = malloc(n * sizeof *seen);` }, cost: "n" },
  { rule: "The output counts.", src: {
    js: `const out = [];
for (const x of a) out.push(x * 2);
return out;`,
    python: `out = []
for x in a: out.append(x * 2)
return out`,
    c: `int *out = malloc(n * sizeof *out);
for (int i = 0; i < n; i++) out[i] = a[i] * 2;
return out;` }, cost: "n" },
  { rule: "Two indexes, no copy.", src: {
    js: `let i = 0, j = a.length - 1;
while (i < j) {
  [a[i], a[j]] = [a[j], a[i]];
  i++; j--;
}`,
    python: `i, j = 0, len(a) - 1
while i < j:
    a[i], a[j] = a[j], a[i]
    i += 1
    j -= 1`,
    c: `int i = 0, j = n - 1;
while (i < j) {
  int t = a[i]; a[i] = a[j]; a[j] = t;
  i++; j--;
}` }, cost: "1" },
];

// ---------- 4. traps ----------
const TRAPS = {
  js: [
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
  ],
  python: [
    { call: "a[i:]  a[:]  a + b", time: "n", space: "n", note: "Copies. In recursion, every frame holds one." },
    { call: "x in a  a.index(x)  a.count(x)", time: "n", space: "1", note: "Linear scan of a list. Inside a loop over a: O(n²)." },
    { call: "a.pop(0)  a.insert(0, x)  del a[0]", time: "n", space: "1", note: "Moves every later element. Use an index or a deque." },
    { call: "s += c  in a loop", time: "n2", space: "n", note: "Strings are immutable. Count a copy per step; `\"\".join(parts)` instead." },
    { call: 's[::-1]  list(s)  "".join(a)', time: "n", space: "n", note: "Each builds a new n-sized value." },
    { call: "[f(x) for x in a]  list(a)  set(a)", time: "n", space: "n", note: "A pass and a new collection." },
    { call: "max(a)  min(a)  sum(a)", time: "n", space: "1", note: "One pass, no copy." },
    { call: "sorted(a)  a.sort()", time: "nlogn", space: "n", note: "Not O(n). Timsort may allocate up to n/2." },
    { call: "a.append(x)  a.pop()", time: "1", space: "1", note: "Amortised O(1). A resize copies, but rarely: n appends cost O(n) total." },
    { call: "x in seen  d[k]  k in d", time: "1", space: "1", note: "Average O(1) on a set or dict. The swap that fixes most O(n²) scans." },
  ],
  c: [
    { call: "memcpy(d, a, n)  strdup(s)", time: "n", space: "n", note: "Copies. In recursion, every frame holds one." },
    { call: "strlen(s)", time: "n", space: "1", note: "Scans to the 0 byte. In a loop condition: O(n²). Store the length." },
    { call: "strcat(s, t)  in a loop", time: "n2", space: "n", note: "Scans s from the start on every call. Keep a pointer to the end." },
    { call: "memmove(a, a + 1, n)", time: "n", space: "1", note: "Shifts every later element. Use an index." },
    { call: "realloc(a, n + 1)  per push", time: "n2", space: "n", note: "Can copy the whole block on every push. Double the capacity instead: n pushes cost O(n) total." },
    { call: "qsort(a, n, size, cmp)", time: "nlogn", space: "n", note: "Not O(n). The library may allocate a buffer." },
    { call: "bsearch(&x, a, n, size, cmp)", time: "logn", space: "1", note: "Sorted input only." },
    { call: "a + i  a[i]  *p", time: "1", space: "1", note: "Pointer arithmetic and indexing: no scan, no copy." },
  ],
};

// Cost text: a class id prints as its label; anything else prints as O(text).
const O = (c) => (["1", "logn", "sqrtn", "n", "nlogn", "n2", "n3", "2n", "n2n"].includes(c) ? cx(c) : `O(${c.replace(/\b([nm])\b/g, "<i>$1</i>")})`);

// ---------- 5. questions ----------
// Plain answers to the questions people search for. The FAQPage data below repeats them word for word.
const QUESTIONS = [
  { q: "What is Big O notation?", a: "A bound on how the work grows with the input. Keep the top term, drop the constants: 3n² + n + 5 steps is O(n²)." },
  { q: "How do I find the time complexity of a function?", a: "Count how often the innermost line runs as a function of n. Nested loops multiply, loops in a row add, a halving loop is log n. See [reading time](#time)." },
  { q: "What is space complexity?", a: "The most extra memory alive at one moment: copies, sets and maps, the output, and the call stack. See [space](#space)." },
  { q: "Does recursion cost space?", a: "Yes. Every live call holds a stack frame, so the cost is the deepest chain of calls, not the total count. Naive Fibonacci makes 2ⁿ calls but needs O(n) space." },
  { q: "Is O(n log n) faster than O(n²)?", a: "For large n, yes. At n = 1,000, n log n is about 10,000 steps and n² is 10⁶." },
  { q: "How do I practise Big O?", a: "Read a function, name its time and space class, then check. [The ladder](/) gives a harder function after a right answer and an easier one after a miss." },
];
const link = (s) => md(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const plain = (s) => s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

// The ladder problems whose time is this class, linked from that class.
const problems = await Promise.all(guess.map(async (id) => (await import(`../problems/guess/${id}.js`)).default));
const practice = (cls) => {
  const list = problems.filter((p) => p.time === cls);
  return list.length ? `<p class="practice">practice: ${list.map((p) => `<a href="/p/${p.id}/">${esc(p.title)}</a>`).join(", ")}</p>` : "";
};

const toc = [["classes", "classes"], ["time", "reading time"], ["recursion", "recursion"], ["space", "space"], ["traps", "traps"], ["questions", "questions"]];

const body = `  <a class="skip" href="#main">Skip to the reference</a>
  <header class="status">
    <a class="brand" href="/"><b>complexity</b> <span>trainer</span></a>
    <nav class="paths" aria-label="Drills">
      <a href="/" data-path="ladder">ladder</a>
      <a href="/daily" data-path="daily">daily</a>
      <a href="/rewrite" data-path="change"><span class="lw">rewrite</span><span class="rw"> drill</span></a>
      <a href="/theory" data-path="theory" aria-current="page">theory</a>
    </nav>
  </header>
  <main id="main" tabindex="-1">
    <article class="theory">
      <header class="th-head">
        <h1 class="title"><b>theory</b> · reading cost off code</h1>
        <nav class="toc" aria-label="Sections">${toc.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}</nav>
        <div class="seg th-lang" role="group" aria-label="Language">${LANGS.map(([l, label, short]) => `<button type="button" data-lang="${l}" aria-pressed="${l === "js"}" aria-label="${label}">${label === short ? label : `<span class="l-full">${label}</span><span class="l-short" aria-hidden="true">${short}</span>`}</button>`).join("")}</div>
      </header>

      <section id="classes" aria-labelledby="h-classes">
        <h2 id="h-classes">classes <span>slowest growth first · steps at n = 1,000</span></h2>
        <ol class="cls">
${CLASSES.map((c) => `          <li id="${ANCHOR[c.id]}">
            <div class="cls-key"><b>${cx(c.id)}</b>${curve(c.id)}<span class="at">≈ ${c.at}</span></div>
            <div class="cls-body"><p>${each(c.shape, md)}</p>${code(c.src)}${practice(c.id)}</div>
          </li>`).join("\n")}
        </ol>
      </section>

      <section id="time" aria-labelledby="h-time">
        <h2 id="h-time">reading time <span>count how often the innermost line runs</span></h2>
        <ol class="rules">
${RULES.map((r) => `          <li><h3>${each(r.rule, md)}</h3>${code(r.src)}<p class="cost">${O(r.cost)}</p></li>`).join("\n")}
        </ol>
      </section>

      <section id="recursion" aria-labelledby="h-recursion">
        <h2 id="h-recursion">recursion <span>calls × work per call · calls = branches<sup>depth</sup></span></h2>
        <table class="grid rec">
          <thead><tr><th scope="col">each call makes</th><th scope="col">calls</th><th scope="col">work per call</th><th scope="col">time</th></tr></thead>
          <tbody>
${RECURSION.map((r) => `            <tr${r.only ? ` data-code="${r.only}"` : ""}><th scope="row"><code>${each(r.call, esc)}</code></th><td data-k="calls">${esc(r.calls)}</td><td data-k="per call">${esc(r.per)}</td><td class="cost">${O(r.total)}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </section>

      <section id="space" aria-labelledby="h-space">
        <h2 id="h-space">space <span>the most memory alive at one moment</span></h2>
        <ol class="rules">
${SPACE.map((r) => `          <li><h3>${each(r.rule, md)}</h3>${code(r.src)}<p class="cost">${O(r.cost)}</p></li>`).join("\n")}
        </ol>
      </section>

      <section id="traps" aria-labelledby="h-traps">
        <h2 id="h-traps">traps <span>one line that hides a loop or a copy</span></h2>
        <table class="grid traps">
          <thead><tr><th scope="col">call</th><th scope="col">time</th><th scope="col">space</th><th scope="col">note</th></tr></thead>
${LANGS.map(([l]) => `          <tbody data-code="${l}">
${TRAPS[l].map((t) => `            <tr><th scope="row"><code>${esc(t.call).replace(/  /g, "</code> <code>")}</code></th><td data-k="time" class="cost">${O(t.time)}</td><td data-k="space" class="cost">${O(t.space)}</td><td class="note">${md(t.note)}</td></tr>`).join("\n")}
          </tbody>`).join("\n")}
        </table>
      </section>

      <section id="questions" aria-labelledby="h-questions">
        <h2 id="h-questions">questions</h2>
        <dl class="faq">
${QUESTIONS.map((x) => `          <dt>${esc(x.q)}</dt><dd>${link(x.a)}</dd>`).join("\n")}
        </dl>
      </section>

      <p class="th-end"><a class="btn" href="/">Back to the ladder</a></p>
    </article>
  </main>
  <footer class="account" id="account" aria-label="Account"></footer>
  <script type="module">
    // Optional modules load with import(): a blocked file leaves the page working.
    const relay = import("/lib/relay.js").catch(() => null);
    const track = (...a) => relay.then((m) => m && m.track(...a)).catch(() => {});
    relay.then((m) => m && m.pageview()).catch(() => {});
    import("/lib/account.js").then(async ({ fetchMe, renderAccount }) => {
      const me = await fetchMe();
      renderAccount(document.getElementById("account"), me);
      relay.then((m) => m && m.identify(me)).catch(() => {});
    }).catch(() => {});
    // Each section counts once, when half of it (or half the screen) is in view.
    if ("IntersectionObserver" in window) {
      const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        track("theory_section_viewed", { section: e.target.id, language: document.documentElement.dataset.code });
      }), { threshold: [0, 0.5], rootMargin: "0px 0px -50% 0px" });
      document.querySelectorAll("main section[id]").forEach((s) => seen.observe(s));
    }
    // The language toggle shares the app's setting (ct2:lang), so the ladder and this page agree.
    const seg = document.querySelector(".th-lang");
    const show = (l) => {
      document.documentElement.dataset.code = l;
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
    };
    show(document.documentElement.dataset.code);
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.lang !== document.documentElement.dataset.code) track("language_changed", { from: document.documentElement.dataset.code, to: b.dataset.lang, where: "theory" });
      show(b.dataset.lang);
      try { localStorage.setItem("ct2:lang", JSON.stringify(b.dataset.lang)); } catch { /* storage off: fine */ }
    });
  </script>`;

// Search title and description: under 60 and 155 characters.
const title = "Big O Notation: Time and Space Complexity from Code";
const description = "Learn time complexity from code: each Big O class with the loop that makes it, rules for time and space, recursion, and calls that hide a loop.";
if (title.length > 60 || description.length > 155) throw new Error("theory: title or description too long");
const ld = [
  {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description,
    url: SITE + "theory",
    inLanguage: "en",
    image: SITE + "assets/og.png",
    about: [{ "@type": "Thing", name: "Big O notation" }, { "@type": "Thing", name: "Time complexity" }, { "@type": "Thing", name: "Space complexity" }],
    isAccessibleForFree: true,
    author: AUTHOR,
    publisher: { "@type": "Organization", name: "Complexity Trainer", url: SITE },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QUESTIONS.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: plain(x.a) } })),
  },
];
const image = SITE + "assets/og.png";
const alt = "A recursive sum function in white monospace on near-black, with red carets under the slice call and the note: slice(1) copies n−1 elements.";
const url = SITE + "theory";

const page = `<!doctype html>
<html lang="en" data-code="js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- Written by scripts/theory-page.mjs; edit there. -->
  <script>try { const l = JSON.parse(localStorage.getItem("ct2:lang")); if (l === "python" || l === "c") document.documentElement.dataset.code = l; } catch { /* storage off: JS */ }</script>
  <title>${esc(title)}</title>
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
  ${ld.map(jsonLd).join("\n  ")}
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
