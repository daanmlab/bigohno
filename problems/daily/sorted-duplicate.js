export default {
  id: "sorted-duplicate",
  title: "Duplicates after a sort",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "nlogn",
  space: "n",
  summary: "The scan is O(n), but the sort before it is O(n log n), and the sort sets the total. The copy holds n values: O(n) space.",
  code: {
    js: `function hasDuplicate(nums) {
  const sorted = nums.slice().sort((a, b) => a - b);  @@ A copy (O(n) space), then a sort: O(n log n).
  for (let i = 1; i < sorted.length; i++) {           @@ [n] Equal values now sit side by side.
    if (sorted[i] === sorted[i - 1]) return true;     @@ ]
  }
  return false;                                       @@ n log n + n = O(n log n).
}`,
    python: `def has_duplicate(nums):
    s = sorted(nums)                                  @@ A sorted copy: O(n) space and O(n log n) time.
    for i in range(1, len(s)):                        @@ [n] Equal values now sit side by side.
        if s[i] == s[i - 1]:
            return True                               @@ ]
    return False                                      @@ n log n + n = O(n log n).`,
    c: `static int cmp(const void *a, const void *b) {
  int x = *(const int *)a, y = *(const int *)b;
  return (x > y) - (x < y);
}

bool has_duplicate(const int *nums, int n) {
  int *s = malloc(n * sizeof *s);                     @@ A copy: O(n) space.
  memcpy(s, nums, n * sizeof *s);
  qsort(s, n, sizeof *s, cmp);                        @@ The sort: O(n log n).
  bool dup = false;
  for (int i = 1; i < n && !dup; i++) {               @@ [n] Equal values now sit side by side.
    dup = s[i] == s[i - 1];                           @@ ]
  }
  free(s);
  return dup;                                         @@ n log n + n = O(n log n).
}`,
  },
  fn: "hasDuplicate",
  tests: [{ args: [[3, 1, 2]], expected: false }, { args: [[3, 1, 3]], expected: true }, { args: [[]], expected: false }],
  gen: (n) => [Array.from({ length: n }, (_, i) => (i * 7919) % n)],
  sizes: [1024, 2048, 4096, 8192, 16384],
};
