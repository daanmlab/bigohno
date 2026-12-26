export default {
  id: "unshift-build",
  title: "Reverse by adding to the front",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  summary: "One loop, but unshift moves every element already in out one place to the right. 1 + 2 + … + n moves = O(n²).",
  langSummary: { python: "One loop, but insert(0, x) moves every element already in out one place to the right. 1 + 2 + … + n moves = O(n²).", c: "One loop, but memmove shifts every element already in out one place to the right. 1 + 2 + … + n moves = O(n²)." },
  code: {
    js: `function reversed(nums) {
  const out = [];                             @@ n values: O(n) space.
  for (const x of nums) {                     @@ [n] One visible loop.
    out.unshift(x);                           @@ unshift moves every element already in out one place right: up to n moves. ]
  }
  return out;                                 @@ 1 + 2 + … + n = O(n²).
}`,
    python: `def reversed_list(nums):
    out = []                                  @@ n values: O(n) space.
    for x in nums:                            @@ [n] One visible loop.
        out.insert(0, x)                      @@ insert(0, x) moves every element already in out one place right: up to n moves. ]
    return out                                @@ 1 + 2 + … + n = O(n²).`,
    c: `int *reversed(const int *nums, int n) {
  int *out = malloc(n * sizeof *out);         @@ n values: O(n) space.
  for (int i = 0; i < n; i++) {               @@ [n] One visible loop.
    memmove(out + 1, out, i * sizeof *out);   @@ memmove shifts the i elements already in out one place right: up to n moves.
    out[0] = nums[i];                         @@ ]
  }
  return out;                                 @@ 1 + 2 + … + n = O(n²).
}`,
  },
  fn: "reversed",
  tests: [{ args: [[1, 2, 3]], expected: [3, 2, 1] }, { args: [[]], expected: [] }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100))],
  sizes: [500, 1000, 2000, 4000],
};
