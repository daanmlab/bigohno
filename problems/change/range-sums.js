export default {
  id: "range-sums",
  title: "Many range sums",
  difficulty: "hard",
  fn: "rangeSums",
  task: "For each query [lo, hi] (inclusive), return the sum of nums[lo..hi]. Return the sums in query order.",
  n: "n is the length of nums. There are also n queries.",
  from: { time: "n2", space: "n" },
  target: { time: "n" },
  start: `function rangeSums(nums, queries) {
  const out = [];
  for (const [lo, hi] of queries) {
    let sum = 0;
    for (let i = lo; i <= hi; i++) sum += nums[i];
    out.push(sum);
  }
  return out;
}`,
  reference: `function rangeSums(nums, queries) {
  const prefix = new Array(nums.length + 1).fill(0);  @@ prefix[k] = sum of the first k elements. O(n) space.
  for (let i = 0; i < nums.length; i++) {      @@ [n] Build once: O(n).
    prefix[i + 1] = prefix[i] + nums[i];       @@ ]
  }
  const out = [];
  for (const [lo, hi] of queries) {            @@ [n] One pass over the queries.
    out.push(prefix[hi + 1] - prefix[lo]);     @@ Any range sum is a difference of two prefixes: O(1). ]
  }
  return out;                                  @@ O(n + q) instead of O(n · q).
}`,
  explanation: "Every query re-adds numbers that earlier queries already added. Precompute running totals once; then each query is one subtraction.",
  tests: [
    { args: [[1, 2, 3, 4], [[0, 3], [1, 2], [2, 2]]], expected: [10, 5, 3] },
    { args: [[5], [[0, 0]]], expected: [5] },
    { args: [[-1, 4, -2], [[0, 1], [0, 2]]], expected: [3, 1] },
  ],
  sizes: [250, 500, 1000, 2000, 4000],
  gen: (n, rand) => [
    Array.from({ length: n }, () => rand(100)),
    Array.from({ length: n }, (_, i) => [i % 3, n - 1 - (i % 5)]),
  ],
};
