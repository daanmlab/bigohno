// Validate every problem file: markers parse, change-mode references pass their tests,
// and the measured growth of start code and reference matches the declared classes.
// Run: node scripts/check-problems.mjs
import { createRequire } from "node:module";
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
for (const id of daily) if (!guess.includes(id)) fail(`daily: ${id} is not a guess problem`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(DAILY_START)) fail(`daily: DAILY_START ${DAILY_START} is not YYYY-MM-DD`);
console.log(`daily ${daily.length} problems from ${DAILY_START}`);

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
console.log(failures ? `\n${failures} problem(s) failed` : "\nAll problems valid");
process.exit(failures ? 1 : 0);
