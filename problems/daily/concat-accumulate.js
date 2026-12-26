export default {
  id: "concat-accumulate",
  title: "Collect with concat",
  difficulty: "hard",
  n: "n is the length of nums; take the worst case, all values even.",
  time: "n2",
  space: "n",
  measure: "time",
  summary: "concat builds a whole new array to add one value: up to n copies per pass, 1 + 2 + … + n = O(n²). Each old array is dropped, so only O(n) is held at once.",
  langSummary: { python: "out + [x] builds a whole new list to add one value: up to n copies per pass, 1 + 2 + … + n = O(n²). Each old list is dropped, so only O(n) is held at once.", c: "Each add allocates a new array and copies the old one in: up to n copies per pass, 1 + 2 + … + n = O(n²). The old array is freed, so only O(n) is held at once." },
  code: {
    js: `function evens(nums) {
  let out = [];
  for (const x of nums) {                     @@ [n] One pass.
    if (x % 2 === 0) out = out.concat([x]);   @@ concat copies the whole array to add one value: up to n per pass. ]
  }
  return out;                                 @@ 1 + 2 + … + n = O(n²). Old copies are dropped: O(n) held.
}`,
    python: `def evens(nums):
    out = []
    for x in nums:                            @@ [n] One pass.
        if x % 2 == 0:
            out = out + [x]                   @@ out + [x] copies the whole list to add one value: up to n per pass. ]
    return out                                @@ 1 + 2 + … + n = O(n²). Old copies are dropped: O(n) held.`,
    c: `int *evens(const int *nums, int n, int *count) {
  int *out = NULL;
  *count = 0;
  for (int i = 0; i < n; i++) {               @@ [n] One pass.
    if (nums[i] % 2 != 0) continue;
    int *grown = malloc((*count + 1) * sizeof *grown);
    if (*count) memcpy(grown, out, *count * sizeof *out);  @@ Copies the whole array to add one value: up to n per pass.
    grown[(*count)++] = nums[i];
    free(out);                                @@ The old copy is freed: O(n) held at once.
    out = grown;                              @@ ]
  }
  return out;                                 @@ 1 + 2 + … + n = O(n²).
}`,
  },
  fn: "evens",
  tests: [{ args: [[1, 2, 3, 4]], expected: [2, 4] }, { args: [[]], expected: [] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => 2 * i)],
  sizes: [250, 500, 1000, 2000],
};
