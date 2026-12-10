/*
 * Measurement engine. Runs in a Web Worker (see worker.js) and in Node for tests.
 *
 * It does three things:
 * 1. instrument(): rewrites user code with acorn so that every loop pass and every
 *    function call adds one "op", array literals and new keys add "allocations",
 *    and function entry/exit tracks the recursion depth.
 * 2. installCounters(): wraps built-ins whose cost is hidden (includes, indexOf, slice,
 *    sort, Set.add, ...) so that their real work is counted too.
 * 3. runJob(): checks the tests, then runs the code at growing input sizes and reports
 *    ops, allocations, depth and wall-clock time per size.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  else root.ComplexityEngine = factory;
})(typeof self !== "undefined" ? self : this, function createEngine(acorn, G) {
  "use strict";

  // ---------- counters ----------
  const C = { on: false, ops: 0, allocs: 0, depth: 0, maxDepth: 0 };
  function reset() {
    C.ops = 0; C.allocs = 0; C.depth = 0; C.maxDepth = 0;
  }

  const rt = {
    __op() { C.ops++; },
    __enter() {
      C.ops++;
      if (++C.depth > C.maxDepth) C.maxDepth = C.depth;
    },
    __exit() { C.depth--; },
    __arr(a) {
      if (C.on) C.allocs += a.length;
      return a;
    },
    __arrN(a) {
      if (C.on && a && typeof a.length === "number") C.allocs += a.length;
      return a;
    },
    __set(obj, key, val) {
      if (C.on && obj !== null && (typeof obj === "object" || typeof obj === "function")) {
        if (Array.isArray(obj)) {
          const i = typeof key === "number" ? key : Number(key);
          if (Number.isInteger(i) && i >= obj.length) C.allocs += i - obj.length + 1;
        } else if (!Object.prototype.hasOwnProperty.call(obj, key)) {
          C.allocs++;
        }
      }
      obj[key] = val;
      return val;
    },
  };

  // ---------- instrumentation ----------
  function walk(node, depth, visit) {
    if (!node || typeof node.type !== "string") return;
    visit(node, depth);
    for (const key in node) {
      if (key === "type" || key === "start" || key === "end" || key === "loc") continue;
      const v = node[key];
      if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === "string" && walk(c, depth + 1, visit));
      else if (v && typeof v.type === "string") walk(v, depth + 1, visit);
    }
  }

  const LOOPS = new Set([
    "ForStatement", "ForInStatement", "ForOfStatement", "WhileStatement", "DoWhileStatement",
  ]);
  const FUNCS = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

  function instrument(code) {
    const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", preserveParens: true });
    // An edit replaces [start, end) with text. kind 0 = closer, 1 = opener (same position:
    // closers go first; openers outer-first; closers inner-first).
    const edits = [];
    const open = (pos, text, d) => edits.push({ start: pos, end: pos, text, kind: 1, d });
    const close = (pos, text, d) => edits.push({ start: pos, end: pos, text, kind: 0, d });
    const replace = (start, end, text, d) => edits.push({ start, end, text, kind: 2, d });

    walk(ast, 0, (node, d) => {
      if (LOOPS.has(node.type)) {
        const b = node.body;
        if (b.type === "BlockStatement") open(b.start + 1, "__op();", d + 1);
        else {
          open(b.start, "{__op();", d);
          close(b.end, "}", d);
        }
      } else if (FUNCS.has(node.type)) {
        const b = node.body;
        if (b.type === "BlockStatement") {
          open(b.start + 1, "__enter();try{", d + 1);
          close(b.end - 1, "}finally{__exit();}", d + 1);
        } else {
          open(b.start, "{__enter();try{return (", d);
          close(b.end, ");}finally{__exit();}}", d);
        }
      } else if (node.type === "ArrayExpression") {
        open(node.start, "__arr(", d);
        close(node.end, ")", d);
      } else if (
        (node.type === "NewExpression" || node.type === "CallExpression") &&
        node.callee.type === "Identifier" && node.callee.name === "Array"
      ) {
        open(node.start, "__arrN(", d);
        close(node.end, ")", d);
      } else if (
        node.type === "AssignmentExpression" && node.operator === "=" &&
        node.left.type === "MemberExpression" && !node.left.optional &&
        node.left.object.type !== "Super"
      ) {
        const L = node.left;
        open(L.start, "__set(", d);
        if (L.computed) {
          replace(L.object.end, L.property.start, ",", d);
          replace(L.property.end, node.right.start, ",", d);
        } else {
          replace(L.object.end, node.right.start, "," + JSON.stringify(L.property.name) + ",", d);
        }
        close(node.end, ")", d);
      }
    });

    edits.sort((a, b) => {
      if (a.start !== b.start) return a.start - b.start;
      if (a.kind !== b.kind) return a.kind - b.kind; // closers, then openers, then replaces
      return a.kind === 0 ? b.d - a.d : a.d - b.d;
    });
    let out = "";
    let pos = 0;
    for (const e of edits) {
      out += code.slice(pos, e.start) + e.text;
      pos = Math.max(pos, e.end);
    }
    return out + code.slice(pos);
  }

  // ---------- hidden-cost built-ins ----------
  let installed = false;
  function installCounters() {
    if (installed) return;
    installed = true;
    const AP = Array.prototype;
    const SP = String.prototype;
    const wrap = (proto, name, cost) => {
      const orig = proto[name];
      if (typeof orig !== "function") return;
      Object.defineProperty(proto, name, {
        configurable: true, writable: true,
        value: function (...args) {
          const res = orig.apply(this, args);
          if (C.on) cost.call(this, res, args);
          return res;
        },
      });
    };
    const len = function () { return this.length >>> 0; };
    const searchCost = function (res) {
      C.ops += res === -1 || res === false || res === undefined ? len.call(this) : (typeof res === "number" ? res + 1 : len.call(this));
    };
    for (const m of ["indexOf", "lastIndexOf", "includes"]) wrap(AP, m, function (res) {
      // includes returns a boolean; count a full scan when not found, else the found index.
      if (m === "includes" && res) {
        C.on = false;
        const i = AP.indexOf.call(this, arguments[1][0]);
        C.on = true;
        C.ops += i + 1;
      } else searchCost.call(this, res);
    });
    const allocResult = function (res) {
      if (res && typeof res.length === "number") {
        C.allocs += res.length;
        C.ops += res.length;
      }
    };
    for (const m of ["slice", "concat", "flat", "toReversed", "toSorted", "toSpliced", "with"]) wrap(AP, m, allocResult);
    for (const m of ["map", "filter", "flatMap"]) wrap(AP, m, function (res) { if (res) C.allocs += res.length; });
    for (const m of ["reverse", "fill", "copyWithin"]) wrap(AP, m, function () { C.ops += len.call(this); });
    wrap(AP, "join", function (res) { C.ops += len.call(this); C.allocs += res.length; });
    wrap(AP, "splice", function (res) { C.ops += len.call(this); C.allocs += res.length; });
    wrap(AP, "shift", function () { C.ops += len.call(this) + 1; });
    wrap(AP, "unshift", function (_r, args) { C.ops += len.call(this); C.allocs += args.length; });
    wrap(AP, "push", function (_r, args) { C.ops += 1; C.allocs += args.length; });
    wrap(AP, "sort", function () {
      const n = len.call(this);
      C.ops += n > 1 ? Math.ceil(n * Math.log2(n)) : 1;
    });
    const origFrom = Array.from;
    Array.from = function (...args) {
      const res = origFrom.apply(this, args);
      if (C.on) { C.allocs += res.length; C.ops += res.length; }
      return res;
    };
    const keyFns = ["keys", "values", "entries"];
    for (const k of keyFns) {
      const orig = Object[k];
      Object[k] = function (o) {
        const res = orig.call(Object, o);
        if (C.on) { C.allocs += res.length; C.ops += res.length; }
        return res;
      };
    }

    const strScan = function (res) { C.ops += this.length; if (typeof res === "string") C.allocs += res.length; };
    for (const m of ["indexOf", "lastIndexOf", "includes", "startsWith", "endsWith", "search", "match"]) wrap(SP, m, function () { C.ops += this.length; });
    for (const m of ["slice", "substring", "substr", "toUpperCase", "toLowerCase", "trim", "replace", "replaceAll", "concat", "padStart", "padEnd", "normalize"]) wrap(SP, m, strScan);
    wrap(SP, "repeat", function (res) { C.ops += res.length; C.allocs += res.length; });
    wrap(SP, "split", function (res) { C.ops += this.length; C.allocs += res.length; });

    const setAdd = Set.prototype.add;
    Object.defineProperty(Set.prototype, "add", {
      configurable: true, writable: true,
      value: function (v) {
        if (C.on) { C.ops++; if (!this.has(v)) C.allocs++; }
        return setAdd.call(this, v);
      },
    });
    const mapSet = Map.prototype.set;
    Object.defineProperty(Map.prototype, "set", {
      configurable: true, writable: true,
      value: function (k, v) {
        if (C.on) { C.ops++; if (!this.has(k)) C.allocs++; }
        return mapSet.call(this, k, v);
      },
    });
    // new Set(iterable) / new Map(iterable) copy their input.
    const OrigSet = G.Set;
    const OrigMap = G.Map;
    G.Set = class Set extends OrigSet {
      constructor(it) {
        super();
        if (it != null) for (const v of it) this.add(v);
      }
    };
    G.Map = class Map extends OrigMap {
      constructor(it) {
        super();
        if (it != null) for (const [k, v] of it) this.set(k, v);
      }
    };
  }

  // ---------- compile and run ----------
  function compile(code, fnName, instrumented) {
    const src = instrumented ? instrument(code) : code;
    const names = Object.keys(rt);
    // eslint-disable-next-line no-new-func
    const factory = new Function(...names, `"use strict";\n${src}\n;return typeof ${fnName} === "function" ? ${fnName} : undefined;`);
    const fn = factory(...names.map((k) => rt[k]));
    if (typeof fn !== "function") throw new Error(`Define a function named ${fnName}.`);
    return fn;
  }

  function measureCall(fn, args) {
    reset();
    C.on = true;
    let result;
    try {
      result = fn(...args);
    } finally {
      C.on = false;
    }
    return { result, ops: C.ops, allocs: C.allocs, maxDepth: C.maxDepth };
  }

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (a instanceof Set || a instanceof Map) return deepEqual([...a].sort(), [...b].sort());
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => deepEqual(a[k], b[k]));
  }

  function normalize(v, mode) {
    if (mode === "unordered" && Array.isArray(v)) {
      return v.map((x) => (Array.isArray(x) ? [...x].sort(cmp) : x)).sort(cmp);
    }
    return v;
  }
  const cmp = (x, y) => {
    const a = JSON.stringify(x);
    const b = JSON.stringify(y);
    return a < b ? -1 : a > b ? 1 : 0;
  };
  function same(got, expected, mode) {
    return deepEqual(normalize(got, mode), normalize(expected, mode));
  }

  // Deterministic generator so that every run sees the same inputs.
  function rng(seed) {
    let s = seed >>> 0;
    return function rand(maxExclusive) {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      return maxExclusive === undefined ? r : Math.floor(r * maxExclusive);
    };
  }

  const clone = (v) => (typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
  const now = () => (G.performance ? G.performance.now() : Date.now());

  function preview(v) {
    let s;
    try { s = JSON.stringify(v); } catch (e) { s = String(v); }
    if (s === undefined) s = String(v);
    return s.length > 160 ? s.slice(0, 157) + "…" : s;
  }

  /*
   * job: { code, fnName, refCode?, tests, genSrc?, sizes?, compare?, budgetMs? }
   * emit(event): progress events { type: "test" | "size" | "error" | "done", ... }
   */
  function runJob(job, emit) {
    installCounters();
    let plain, inst, ref;
    try {
      plain = compile(job.code, job.fnName, false);
      inst = compile(job.code, job.fnName, true);
      if (job.refCode) ref = compile(job.refCode, job.fnName, false);
    } catch (e) {
      emit({ type: "error", stage: "compile", message: e.message });
      return;
    }

    let allPass = true;
    for (let i = 0; i < (job.tests || []).length; i++) {
      const t = job.tests[i];
      let got, error;
      try {
        got = plain(...clone(t.args));
      } catch (e) {
        error = e.message;
      }
      const pass = !error && same(got, t.expected, job.compare);
      if (!pass) allPass = false;
      emit({ type: "test", index: i, pass, input: preview(t.args), expected: preview(t.expected), got: error ? "Error: " + error : preview(got) });
    }
    if (!allPass || !job.genSrc) {
      emit({ type: "done", allPass, measured: false });
      return;
    }

    // eslint-disable-next-line no-eval
    const gen = (0, eval)("(" + job.genSrc + ")");
    const started = now();
    const budget = job.budgetMs || 6000;
    for (const n of job.sizes) {
      const args = gen(n, rng(n * 7919 + 17));
      let expected;
      if (ref) {
        try { expected = ref(...clone(args)); } catch (e) { expected = undefined; }
      }
      let m;
      try {
        m = measureCall(inst, clone(args));
      } catch (e) {
        emit({ type: "error", stage: "run", n, message: e instanceof RangeError ? "Stack overflow at n = " + n + ". Deep recursion uses O(depth) space." : e.message });
        return;
      }
      const correct = ref ? same(m.result, expected, job.compare) : true;
      // Wall clock on the uninstrumented code: repeat until about 15 ms, take the median.
      const times = [];
      let total = 0;
      for (let rep = 0; rep < 25 && (total < 15 || times.length < 3); rep++) {
        const a = clone(args);
        const t0 = now();
        plain(...a);
        const dt = now() - t0;
        times.push(dt);
        total += dt;
        if (now() - started > budget) break;
      }
      times.sort((x, y) => x - y);
      emit({ type: "size", n, ops: m.ops, allocs: m.allocs, maxDepth: m.maxDepth, ms: times[times.length >> 1], correct, got: correct ? undefined : preview(m.result), expected: correct ? undefined : preview(expected) });
      if (now() - started > budget) {
        emit({ type: "done", allPass: true, measured: true, truncated: n !== job.sizes[job.sizes.length - 1] });
        return;
      }
    }
    emit({ type: "done", allPass: true, measured: true, truncated: false });
  }

  return { instrument, runJob, rng };
});
