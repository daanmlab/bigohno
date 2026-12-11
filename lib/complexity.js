// Complexity classes, labels, and the growth-curve classifier.

const L2 = Math.log2;

export const CLASSES = [
  { id: "1", label: "O(1)", html: "O(1)", f: () => 1 },
  { id: "logn", label: "O(log n)", html: "O(log <i>n</i>)", f: (n) => L2(n) },
  { id: "sqrtn", label: "O(√n)", html: "O(√<i>n</i>)", f: (n) => Math.sqrt(n) },
  { id: "n", label: "O(n)", html: "O(<i>n</i>)", f: (n) => n },
  { id: "nlogn", label: "O(n log n)", html: "O(<i>n</i> log <i>n</i>)", f: (n) => n * L2(n) },
  { id: "n2", label: "O(n²)", html: "O(<i>n</i><sup>2</sup>)", f: (n) => n * n },
  { id: "n3", label: "O(n³)", html: "O(<i>n</i><sup>3</sup>)", f: (n) => n * n * n },
  { id: "2n", label: "O(2ⁿ)", html: "O(2<sup><i>n</i></sup>)", f: (n) => Math.pow(2, n), lf: (n) => n * Math.LN2 },
  { id: "n2n", label: "O(n·2ⁿ)", html: "O(<i>n</i>·2<sup><i>n</i></sup>)", f: (n) => n * Math.pow(2, n), lf: (n) => Math.log(n) + n * Math.LN2 },
];

export const byId = Object.fromEntries(CLASSES.map((c, i) => [c.id, { ...c, rank: i }]));

export function html(id) {
  return byId[id] ? byId[id].html : id;
}

/*
 * Pick the class whose curve best explains the measurements.
 * For each class we look at the ratio y / f(n) across sizes. The right class keeps that
 * ratio flat, so we score by the spread of log ratios and prefer the simpler class on a
 * near tie. Returns { id, scores }.
 */
export function classify(points, { allow } = {}) {
  const pts = points.filter((p) => p.n > 1 && Number.isFinite(p.y)).map((p) => ({ n: p.n, y: Math.max(p.y, 1) }));
  if (pts.length < 3) return { id: null, scores: [] };
  const ys = pts.map((p) => p.y);
  // Flat (or nearly flat) data is constant.
  if (Math.max(...ys) / Math.min(...ys) < 1.15) return { id: "1", scores: [] };
  const candidates = CLASSES.filter((c) => !allow || allow.includes(c.id));
  const scores = candidates.map((c) => {
    const r = pts.map((p) => Math.log(p.y) - (c.lf ? c.lf(p.n) : Math.log(c.f(p.n))));
    const mean = r.reduce((a, b) => a + b, 0) / r.length;
    // Weight the larger sizes more: small n is dominated by fixed costs.
    let sum = 0;
    let wsum = 0;
    r.forEach((v, i) => {
      const w = 1 + i;
      sum += w * (v - mean) ** 2;
      wsum += w;
    });
    // Penalise a drifting trend more than noise: compare first and last ratio.
    const drift = Math.abs(r[r.length - 1] - r[Math.max(0, r.length - 3)]);
    return { id: c.id, score: Math.sqrt(sum / wsum) + 0.5 * drift };
  });
  const best = Math.min(...scores.map((s) => s.score));
  const pick = scores.find((s) => s.score <= best + 0.04);
  return { id: pick.id, scores };
}

// ---------- growth curves ----------
// The app and the theory page draw the same curves.
// Each class drawn over n = 1..16. Choices normalise each curve on its own, so the shape shows.
// Comparisons share one scale, so a slow class flattens next to a fast one.
export const N1 = 16;
export const fOf = (id) => {
  const c = byId[id];
  return (n) => (c.lf ? Math.exp(c.lf(n)) : c.f(n));
};
export const LIFT = 0.08; // keep every curve off the bottom edge, so a slow class still shows
export function curvePoints(id, w, h, max, samples = 40) {
  const f = fOf(id);
  const pts = [];
  for (let k = 0; k <= samples; k++) {
    const n = 1 + (k / samples) * (N1 - 1);
    let y;
    if (id === "1") y = max == null ? 0.12 : 1 / max;
    else y = f(n) / (max == null ? f(N1) : max);
    pts.push([(k / samples) * w, h - (LIFT + (1 - LIFT) * Math.min(1, y)) * h]);
  }
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
}

export function rank(id) {
  return byId[id] ? byId[id].rank : Infinity;
}

/*
 * Annotated code. Each code line may end with a marker:
 *   code   @@ [label] note text ]
 * "[label]" at the start of the note opens a loop bracket (label is the multiplier,
 * for example "n" or "log n"). Each "]" at the end of the note closes one bracket after
 * this line. Returns { lines: [{ code, note }], brackets: [{ from, to, label, depth }] }.
 */
export function parseAnnotated(src) {
  const raw = src.replace(/\s+$/, "").split("\n");
  const lines = [];
  const brackets = [];
  const stack = [];
  raw.forEach((line, i) => {
    const at = line.indexOf("@@");
    let code = line;
    let note = "";
    if (at !== -1) {
      code = line.slice(0, at).replace(/\s+$/, "");
      note = line.slice(at + 2).trim();
      const m = note.match(/^\[([^\]]+)\]\s*/);
      if (m) {
        stack.push({ from: i, label: m[1], depth: stack.length });
        note = note.slice(m[0].length);
      }
      let closes = 0;
      while (/\s?\]$/.test(note)) {
        note = note.replace(/\s?\]$/, "");
        closes++;
      }
      note = note.trim();
      for (let k = 0; k < closes && stack.length; k++) {
        const b = stack.pop();
        brackets.push({ ...b, to: i });
      }
    }
    lines.push({ code, note });
  });
  while (stack.length) brackets.push({ ...stack.pop(), to: raw.length - 1 });
  return { lines, brackets };
}

// Carets copy the line's own characters (spaces kept), so they wrap exactly where the line wraps.
export const caretsFor = (code, ch) => code.replace(/\S/g, ch);
// A note is about cost when it opens a loop bracket or states a growth term; other notes are context.
export const isCostly = (note, opensLoop) => opensLoop || /O\(|×|²|³|\bn\s*[×x*]\s*n\b|log₂? n|each level|copies n|\bn elements/.test(note);

export function stripMarkers(src) {
  return parseAnnotated(src).lines.map((l) => l.code).join("\n");
}
