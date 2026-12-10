export default {
  id: "unique-values",
  title: "Unique values in order",
  difficulty: "medium",
  fn: "unique",
  task: "Return the distinct values of nums in order of first appearance.",
  n: "n is the length of nums.",
  from: { time: "n2", space: "n" },
  target: { time: "n" },
  start: `function unique(nums) {
  const out = [];
  for (const x of nums) {
    if (!out.includes(x)) out.push(x);
  }
  return out;
}`,
  reference: `function unique(nums) {
  const seen = new Set();                     @@ O(1) membership instead of scanning out.
  const out = [];
  for (const x of nums) {                     @@ [n] One pass.
    if (!seen.has(x)) {                       @@ Constant time, unlike out.includes(x).
      seen.add(x);
      out.push(x);                            @@ ]
    }
  }
  return out;                                 @@ O(n) time. Set and output: O(n) space.
}`,
  explanation: "includes looks like one call but scans the whole array. Keep a Set next to the output for the membership question and keep the array for the order.",
  tests: [
    { args: [[1, 2, 1, 3, 2]], expected: [1, 2, 3] },
    { args: [[]], expected: [] },
    { args: [[4, 4, 4]], expected: [4] },
    { args: [[3, 1, 2]], expected: [3, 1, 2] },
  ],
  sizes: [500, 1000, 2000, 4000, 8000],
  gen: (n) => [Array.from({ length: n }, (_, i) => i)],
};
