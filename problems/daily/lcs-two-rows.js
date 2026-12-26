export default {
  id: "lcs-two-rows",
  title: "Common subsequence in two rows",
  difficulty: "hard",
  n: "n is the length of a and of b.",
  time: "n2",
  space: "n",
  summary: "Still n² cells to fill: O(n²) time. But each row needs only the row above it, so two rows of n + 1 numbers are enough: O(n) space.",
  code: {
    js: `function lcs(a, b) {
  let prev = new Array(b.length + 1).fill(0); @@ Two rows of n + 1 numbers, reused: O(n) space.
  let cur = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {       @@ [n] Each character of a.
    for (let j = 1; j <= b.length; j++) {     @@ [n] Each character of b.
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1] + 1
        : Math.max(prev[j], cur[j - 1]);      @@ O(1) per cell. ]
    }
    const t = prev;                           @@ Swap the rows: no new memory.
    prev = cur;
    cur = t;                                  @@ ]
  }
  return prev[b.length];                      @@ n² cells, but only O(n) kept.
}`,
    python: `def lcs(a, b):
    prev = [0] * (len(b) + 1)                 @@ Two rows of n + 1 numbers, reused: O(n) space.
    cur = [0] * (len(b) + 1)
    for i in range(1, len(a) + 1):            @@ [n] Each character of a.
        for j in range(1, len(b) + 1):        @@ [n] Each character of b.
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1] + 1
            else:
                cur[j] = max(prev[j], cur[j - 1])  @@ O(1) per cell. ]
        prev, cur = cur, prev                 @@ Swap the rows: no new memory. ]
    return prev[len(b)]                       @@ n² cells, but only O(n) kept.`,
    c: `int lcs(const char *a, int n, const char *b, int m) {
  int *prev = calloc(m + 1, sizeof *prev);    @@ Two rows of n + 1 numbers, reused: O(n) space.
  int *cur = calloc(m + 1, sizeof *cur);
  for (int i = 1; i <= n; i++) {              @@ [n] Each character of a.
    for (int j = 1; j <= m; j++) {            @@ [n] Each character of b.
      if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1] + 1;
      else cur[j] = prev[j] > cur[j - 1] ? prev[j] : cur[j - 1];  @@ O(1) per cell. ]
    }
    int *t = prev;                            @@ Swap the rows: no new memory.
    prev = cur;
    cur = t;                                  @@ ]
  }
  int best = prev[m];
  free(prev);
  free(cur);
  return best;                                @@ n² cells, but only O(n) kept.
}`,
  },
  fn: "lcs",
  tests: [{ args: ["abcde", "ace"], expected: 3 }, { args: ["abc", "def"], expected: 0 }, { args: ["", ""], expected: 0 }, { args: ["aggtab", "gxtxayb"], expected: 4 }],
  gen: (n, rand) => [0, 1].map(() => Array.from({ length: n }, () => "abcd"[rand(4)]).join("")),
  sizes: [50, 100, 200, 400],
};
