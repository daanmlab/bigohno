export default {
  id: "lcs-table",
  title: "Longest common subsequence",
  difficulty: "medium",
  n: "n is the length of a and of b.",
  time: "n2",
  space: "n2",
  summary: "The table has (n + 1)² cells and each takes O(1) to fill: O(n²) time. The whole table is kept: O(n²) space.",
  code: {
    js: `function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));  @@ An (n + 1) × (n + 1) table: O(n²) space.
  for (let i = 1; i <= a.length; i++) {       @@ [n] Each character of a.
    for (let j = 1; j <= b.length; j++) {     @@ [n] Each character of b.
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);  @@ O(1) per cell. ]]
    }
  }
  return dp[a.length][b.length];              @@ n² cells × O(1) = O(n²).
}`,
    python: `def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]  @@ An (n + 1) × (n + 1) table: O(n²) space.
    for i in range(1, len(a) + 1):            @@ [n] Each character of a.
        for j in range(1, len(b) + 1):        @@ [n] Each character of b.
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  @@ O(1) per cell. ]]
    return dp[len(a)][len(b)]                 @@ n² cells × O(1) = O(n²).`,
    c: `int lcs(const char *a, int n, const char *b, int m) {
  int (*dp)[m + 1] = calloc(n + 1, sizeof *dp);  @@ An (n + 1) × (n + 1) table: O(n²) space.
  for (int i = 1; i <= n; i++) {              @@ [n] Each character of a.
    for (int j = 1; j <= m; j++) {            @@ [n] Each character of b.
      if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];  @@ O(1) per cell. ]]
    }
  }
  int best = dp[n][m];
  free(dp);
  return best;                                @@ n² cells × O(1) = O(n²).
}`,
  },
  fn: "lcs",
  tests: [{ args: ["abcde", "ace"], expected: 3 }, { args: ["abc", "def"], expected: 0 }, { args: ["", ""], expected: 0 }],
  gen: (n, rand) => [0, 1].map(() => Array.from({ length: n }, () => "abcd"[rand(4)]).join("")),
  sizes: [50, 100, 200, 400],
};
