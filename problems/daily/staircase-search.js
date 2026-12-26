export default {
  id: "staircase-search",
  title: "Search a sorted grid from a corner",
  difficulty: "hard",
  n: "m is n × n; every row and every column is sorted.",
  time: "n",
  space: "1",
  summary: "Each pass drops a whole row or a whole column, so the walk takes at most 2n passes: O(n), not O(n²). Two indexes: O(1) space.",
  code: {
    js: `function contains(m, target) {
  let r = 0;                                  @@ Two indexes: O(1) space.
  let c = m.length - 1;
  while (r < m.length && c >= 0) {            @@ [2n] Each pass drops a row or a column: at most 2n passes.
    if (m[r][c] === target) return true;
    if (m[r][c] > target) c--;                @@ Too big: the rest of this column is bigger too.
    else r++;                                 @@ Too small: the rest of this row is smaller too. ]
  }
  return false;
}`,
    python: `def contains(m, target):
    r, c = 0, len(m) - 1                      @@ Two indexes: O(1) space.
    while r < len(m) and c >= 0:              @@ [2n] Each pass drops a row or a column: at most 2n passes.
        if m[r][c] == target:
            return True
        if m[r][c] > target:
            c -= 1                            @@ Too big: the rest of this column is bigger too.
        else:
            r += 1                            @@ Too small: the rest of this row is smaller too. ]
    return False`,
    c: `bool contains(const int *m, int n, int target) {
  int r = 0;                                  @@ Two indexes: O(1) space.
  int c = n - 1;
  while (r < n && c >= 0) {                   @@ [2n] Each pass drops a row or a column: at most 2n passes.
    int v = m[r * n + c];
    if (v == target) return true;
    if (v > target) c--;                      @@ Too big: the rest of this column is bigger too.
    else r++;                                 @@ Too small: the rest of this row is smaller too. ]
  }
  return false;
}`,
  },
  fn: "contains",
  tests: [{ args: [[[1, 4], [2, 5]], 5], expected: true }, { args: [[[1, 4], [2, 5]], 3], expected: false }, { args: [[], 1], expected: false }, { args: [[[1, 3, 5], [2, 4, 6], [7, 8, 9]], 7], expected: true }],
  gen: (n) => [Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j)), -1],
  sizes: [64, 128, 256, 512],
};
