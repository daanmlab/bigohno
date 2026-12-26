export default {
  id: "grid-paths-memo",
  title: "Grid paths with a memo",
  difficulty: "medium",
  n: "The grid is n × n; moves go right or down.",
  time: "n2",
  space: "n2",
  summary: "Without the memo this is exponential. With it, each of the n² cells is solved once with two lookups: O(n²) time. The memo holds up to n² entries: O(n²) space.",
  code: {
    js: `function paths(n) {
  const memo = new Map();                     @@ Up to n² entries: O(n²) space.
  function go(r, c) {                         @@ The stack is at most 2n calls deep.
    if (r === n - 1 || c === n - 1) return 1;
    const key = r * n + c;
    if (memo.has(key)) return memo.get(key);  @@ Each cell is solved once.
    const v = go(r + 1, c) + go(r, c + 1);    @@ n² cells × 2 calls = O(n²) time.
    memo.set(key, v);
    return v;
  }
  return go(0, 0);
}`,
    python: `def paths(n):
    memo = {}                                 @@ Up to n² entries: O(n²) space.
    def go(r, c):                             @@ The stack is at most 2n calls deep.
        if r == n - 1 or c == n - 1:
            return 1
        if (r, c) in memo:                    @@ Each cell is solved once.
            return memo[(r, c)]
        v = go(r + 1, c) + go(r, c + 1)       @@ n² cells × 2 calls = O(n²) time.
        memo[(r, c)] = v
        return v
    return go(0, 0)`,
    c: `static double go(double *memo, int n, int r, int c) {  @@ The stack is at most 2n calls deep.
  if (r == n - 1 || c == n - 1) return 1;
  double *m = &memo[r * n + c];
  if (*m >= 0) return *m;                     @@ Each cell is solved once.
  return *m = go(memo, n, r + 1, c) + go(memo, n, r, c + 1);  @@ n² cells × 2 calls = O(n²) time.
}

double paths(int n) {
  double *memo = malloc((size_t)n * n * sizeof *memo);  @@ n² entries: O(n²) space.
  for (int i = 0; i < n * n; i++) memo[i] = -1;
  double v = go(memo, n, 0, 0);
  free(memo);
  return v;
}`,
  },
  fn: "paths",
  tests: [{ args: [1], expected: 1 }, { args: [2], expected: 2 }, { args: [3], expected: 6 }, { args: [4], expected: 20 }],
  gen: (n) => [n],
  sizes: [20, 40, 80, 160],
};
