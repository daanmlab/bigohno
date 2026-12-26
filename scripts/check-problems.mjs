// Validate every problem file: markers parse, change-mode references pass their tests,
// and the measured growth of start code and reference matches the declared classes.
// Run: node scripts/check-problems.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { guess, change, ladder, daily, DAILY_START } from "../problems/index.js";
import { classify, parseAnnotated, stripMarkers, byId } from "../lib/complexity.js";

const require = createRequire(import.meta.url);
const acorn = require("../vendor/acorn.min.js");
const engine = require("../lib/engine.js")(acorn, globalThis);

let failures = 0;
const fail = (msg) => { failures++; console.log("  FAIL " + msg); };

for (const id of guess) {
  const p = (await import(`../problems/guess/${id}.js`)).default;
  if (p.id !== id) fail(`${id}: id mismatch`);
  if (!byId[p.time] || !byId[p.space]) fail(`${id}: unknown class`);
  for (const lang of ["js", "python", "c"]) {
    if (typeof p.code[lang] !== "string") { fail(`${id}: no ${lang} version`); continue; }
    const { lines, brackets } = parseAnnotated(p.code[lang]);
    if (!lines.some((l) => l.note)) fail(`${id}/${lang}: no notes`);
    for (const b of brackets) if (b.to < b.from) fail(`${id}/${lang}: bad bracket`);
  }
  console.log(`guess  ${id.padEnd(22)} ok`);
}

const onLadder = ladder.flat();
for (const id of onLadder) if (!guess.includes(id)) fail(`ladder: ${id} is not a guess problem`);
for (const id of guess) if (!onLadder.includes(id)) fail(`ladder: ${id} is on no rung`);
if (new Set(onLadder).size !== onLadder.length) fail("ladder: a problem is on two rungs");
console.log(`ladder ${ladder.length} rungs, ${onLadder.length} problems`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(DAILY_START)) fail(`daily: DAILY_START ${DAILY_START} is not YYYY-MM-DD`);
if (new Set(daily).size !== daily.length) fail("daily: a problem is listed twice");
const dailyFiles = fs.readdirSync(new URL("../problems/daily/", import.meta.url)).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
for (const id of dailyFiles) if (!daily.includes(id)) fail(`daily: problems/daily/${id}.js is not in the daily list`);

function measure(p, code) {
  const events = [];
  engine.runJob({ code, fnName: p.fn, refCode: stripMarkers(p.reference), tests: p.tests, genSrc: p.gen.toString(), sizes: p.sizes, compare: p.compare, budgetMs: 20000 }, (e) => events.push(e));
  const sizes = events.filter((e) => e.type === "size");
  return {
    events,
    tests: events.filter((e) => e.type === "test"),
    error: events.find((e) => e.type === "error"),
    time: classify(sizes.map((s) => ({ n: s.n, y: s.ops }))).id,
    space: classify(sizes.map((s) => ({ n: s.n, y: s.allocs + s.maxDepth }))).id,
    allCorrect: sizes.every((s) => s.correct),
  };
}

for (const id of change) {
  const p = (await import(`../problems/change/${id}.js`)).default;
  const start = measure(p, p.start);
  const ref = measure(p, stripMarkers(p.reference));
  const line = `change ${id.padEnd(22)} start ${start.time}/${start.space}  ref ${ref.time}/${ref.space}`;
  console.log(line);
  if (start.error) fail(`${id}: start error ${start.error.message}`);
  if (ref.error) fail(`${id}: ref error ${ref.error.message}`);
  if (!start.tests.every((t) => t.pass)) fail(`${id}: start fails a test ${JSON.stringify(start.tests.filter((t) => !t.pass))}`);
  if (!ref.tests.every((t) => t.pass)) fail(`${id}: reference fails a test ${JSON.stringify(ref.tests.filter((t) => !t.pass))}`);
  if (p.from.time && start.time !== p.from.time) fail(`${id}: start time measured ${start.time}, declared ${p.from.time}`);
  if (p.from.space && start.space !== p.from.space) fail(`${id}: start space measured ${start.space}, declared ${p.from.space}`);
  for (const k of ["time", "space"]) {
    if (p.target[k] && byId[ref[k]].rank > byId[p.target[k]].rank) fail(`${id}: reference ${k} ${ref[k]} misses target ${p.target[k]}`);
  }
}
// Daily problems: the same static checks as guess problems, and three runtime checks.
// 1. JavaScript: the tests pass, and the measured growth on gen(n) matches the declared time
//    (and space, unless measure is "time": the engine counts total allocations, not peak memory).
// 2. Python: the same tests pass under python3.
// 3. C: the code compiles (syntax and types) with the usual headers.
const pyCases = [];
const cDir = fs.mkdtempSync(path.join(os.tmpdir(), "bigohno-c-"));
for (const id of daily) {
  if (guess.includes(id)) fail(`daily: ${id} is a ladder problem`);
  let p;
  try { p = (await import(`../problems/daily/${id}.js`)).default; } catch (e) { fail(`daily: ${id}: ${e.message}`); continue; }
  if (p.id !== id) fail(`daily ${id}: id mismatch`);
  if (!byId[p.time] || !byId[p.space]) fail(`daily ${id}: unknown class`);
  if (!["medium", "hard"].includes(p.difficulty)) fail(`daily ${id}: difficulty ${p.difficulty}`);
  for (const lang of ["js", "python", "c"]) {
    if (typeof p.code[lang] !== "string") { fail(`daily ${id}: no ${lang} version`); continue; }
    const { lines, brackets } = parseAnnotated(p.code[lang]);
    if (!lines.some((l) => l.note)) fail(`daily ${id}/${lang}: no notes`);
    for (const b of brackets) if (b.to < b.from) fail(`daily ${id}/${lang}: bad bracket`);
  }
  if (!p.tests || !p.tests.length || !p.gen || !p.sizes || !p.fn) { fail(`daily ${id}: needs fn, tests, gen and sizes`); continue; }
  const m = measure({ ...p, reference: p.code.js }, stripMarkers(p.code.js));
  if (m.error) fail(`daily ${id}: js error ${m.error.message}`);
  if (!m.tests.every((t) => t.pass)) fail(`daily ${id}: js fails a test ${JSON.stringify(m.tests.filter((t) => !t.pass))}`);
  if (m.time !== p.time) fail(`daily ${id}: time measured ${m.time}, declared ${p.time}`);
  if (p.measure !== "time" && m.space !== p.space) fail(`daily ${id}: space measured ${m.space}, declared ${p.space}`);
  console.log(`daily  ${id.padEnd(26)} ${p.time}/${p.space}  measured ${m.time}/${p.measure === "time" ? "-" : m.space}`);
  const py = stripMarkers(p.code.python);
  const pyFn = p.pyFn || (py.match(/^def (\w+)/m) || [])[1];
  pyCases.push({ id, code: py, fn: pyFn, tests: p.tests });
  const cFile = path.join(cDir, `${id}.c`);
  fs.writeFileSync(cFile, stripMarkers(p.code.c) + "\n");
  try {
    execFileSync("cc", ["-fsyntax-only", "-std=c11", "-Wall", "-Werror=implicit-function-declaration", "-Wno-unused-function", "-Wno-unused-variable", ...["stdlib.h", "string.h", "stdbool.h", "stdio.h", "math.h", "limits.h", "stdint.h"].flatMap((h) => ["-include", h]), cFile], { stdio: "pipe" });
  } catch (e) { fail(`daily ${id}: C does not compile\n${String(e.stderr)}`); }
}
fs.rmSync(cDir, { recursive: true, force: true });
const pyHarness = `
import json, sys
sys.setrecursionlimit(10000)
cases = json.loads(sys.stdin.read())
bad = []
for c in cases:
    ns = {}
    try:
        exec(c["code"], ns)
        fn = ns[c["fn"]]
        for t in c["tests"]:
            got = json.loads(json.dumps(fn(*json.loads(json.dumps(t["args"])))))
            if got != t["expected"]:
                bad.append(f'{c["id"]}: python {t["args"]} gave {got}, expected {t["expected"]}')
    except Exception as e:
        bad.append(f'{c["id"]}: python error {type(e).__name__}: {e}')
print(json.dumps(bad))
`;
const pyOut = JSON.parse(execFileSync("python3", ["-I", "-c", pyHarness], { input: JSON.stringify(pyCases) }).toString());
for (const b of pyOut) fail(`daily ${b}`);
console.log(`daily ${daily.length} problems from ${DAILY_START}; python and C checked`);

console.log(failures ? `\n${failures} problem(s) failed` : "\nAll problems valid");
process.exit(failures ? 1 : 0);
