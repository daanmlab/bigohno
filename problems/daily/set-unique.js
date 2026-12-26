export default {
  id: "set-unique",
  title: "Unique values with a set",
  difficulty: "medium",
  n: "n is the length of nums; values are between 0 and n − 1.",
  time: "n",
  space: "n",
  summary: "A set lookup is O(1) on average, so building the set from n values is O(n). The set and the copy hold up to n values: O(n) space.",
  langSummary: { python: "A dict lookup is O(1) on average, so building it from n values is O(n). The dict and the list hold up to n values: O(n) space.", c: "One flag per possible value makes each lookup O(1): one pass is O(n). The flags and the output hold up to n values: O(n) space." },
  code: {
    js: `function unique(nums) {
  const seen = new Set(nums);                 @@ Adds all n values, O(1) each: O(n) time and up to n entries.
  return Array.from(seen);                    @@ One more copy of up to n values: still O(n).
}`,
    python: `def unique(nums):
    seen = dict.fromkeys(nums)                @@ Adds all n values, O(1) each: O(n) time and up to n entries.
    return list(seen)                         @@ One more copy of up to n values: still O(n).`,
    c: `int *unique(const int *nums, int n, int *count) {
  bool *seen = calloc(n, sizeof *seen);       @@ One flag per possible value: O(n) space.
  int *out = malloc(n * sizeof *out);
  *count = 0;
  for (int i = 0; i < n; i++) {               @@ [n] One pass; each check is O(1).
    if (!seen[nums[i]]) {
      seen[nums[i]] = true;
      out[(*count)++] = nums[i];
    }                                         @@ ]
  }
  free(seen);
  return out;                                 @@ O(n) time.
}`,
  },
  fn: "unique",
  tests: [{ args: [[1, 2, 1, 3, 2]], expected: [1, 2, 3] }, { args: [[]], expected: [] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => i)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
