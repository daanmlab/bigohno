export default {
  id: "prefix-queries",
  title: "Range sums with prefix sums",
  difficulty: "medium",
  n: "n is the length of nums; there are n queries.",
  time: "n",
  space: "n",
  summary: "One pass builds n + 1 running sums. After that each range sum is one subtraction: n queries × O(1) = O(n).",
  code: {
    js: `function rangeSums(nums, queries) {
  const prefix = [0];                         @@ n + 1 running sums: O(n) space.
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);  @@ One pass to build them: O(n).
  const out = [];
  for (const [lo, hi] of queries) {           @@ [n] One pass per query.
    out.push(prefix[hi + 1] - prefix[lo]);    @@ Each query is one subtraction: O(1). ]
  }
  return out;                                 @@ n + n = O(n).
}`,
    python: `def range_sums(nums, queries):
    prefix = [0]                              @@ n + 1 running sums: O(n) space.
    for x in nums:                            @@ One pass to build them: O(n).
        prefix.append(prefix[-1] + x)
    out = []
    for lo, hi in queries:                    @@ [n] One pass per query.
        out.append(prefix[hi + 1] - prefix[lo])  @@ Each query is one subtraction: O(1). ]
    return out                                @@ n + n = O(n).`,
    c: `long *range_sums(const int *nums, int n, const int (*queries)[2], int q) {
  long *prefix = malloc((n + 1) * sizeof *prefix);  @@ n + 1 running sums: O(n) space.
  prefix[0] = 0;
  for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];  @@ One pass to build them: O(n).
  long *out = malloc(q * sizeof *out);
  for (int k = 0; k < q; k++) {               @@ [n] One pass per query.
    out[k] = prefix[queries[k][1] + 1] - prefix[queries[k][0]];  @@ Each query is one subtraction: O(1). ]
  }
  free(prefix);
  return out;                                 @@ n + n = O(n).
}`,
  },
  fn: "rangeSums",
  tests: [{ args: [[1, 2, 3, 4], [[0, 1], [1, 3], [2, 2]]], expected: [3, 9, 3] }, { args: [[], []], expected: [] }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100)), Array.from({ length: n }, () => { const a = rand(n), b = rand(n); return [Math.min(a, b), Math.max(a, b)]; })],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
