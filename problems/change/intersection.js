export default {
  id: "intersection",
  title: "Common values",
  difficulty: "medium",
  fn: "common",
  task: "Return the values that appear in both a and b, without repeats, in any order.",
  n: "n is the length of a and of b.",
  from: { time: "n2", space: "n" },
  target: { time: "n" },
  compare: "unordered",
  start: `function common(a, b) {
  const out = [];
  for (const x of a) {
    for (const y of b) {
      if (x === y && !out.includes(x)) out.push(x);
    }
  }
  return out;
}`,
  reference: `function common(a, b) {
  const inB = new Set(b);                     @@ One pass over b to build the set: O(n).
  const out = new Set();                      @@ A set also removes repeats for free.
  for (const x of a) {                        @@ [n] One pass over a.
    if (inB.has(x)) out.add(x);               @@ O(1) lookup replaces the scan of b. ]
  }
  return [...out];                            @@ O(n) time, O(n) space.
}`,
  explanation: "The inner loop scans b to answer 'is x in b?'. Build a Set from b once, then each question costs O(1).",
  tests: [
    { args: [[1, 2, 3], [2, 3, 4]], expected: [2, 3] },
    { args: [[1, 1, 2], [1, 1]], expected: [1] },
    { args: [[], [1]], expected: [] },
    { args: [[5, 6], [7, 8]], expected: [] },
  ],
  sizes: [500, 1000, 2000, 4000, 8000],
  gen: (n) => [Array.from({ length: n }, (_, i) => i * 2), Array.from({ length: n }, (_, i) => i * 3)],
};
