export default {
  id: "row-binary-search",
  title: "Binary search in every row",
  difficulty: "medium",
  n: "m is n × n; every row is sorted.",
  time: "nlogn",
  space: "1",
  summary: "A binary search of log₂ n steps, once for each of the n rows: O(n log n). Three indexes: O(1) space.",
  code: {
    js: `function contains(m, target) {
  for (const row of m) {                      @@ [n] Each of the n rows.
    let lo = 0;                               @@ Three indexes: O(1) space.
    let hi = row.length - 1;
    while (lo <= hi) {                        @@ [log n] Binary search in the row: log₂ n passes.
      const mid = (lo + hi) >> 1;
      if (row[mid] === target) return true;
      if (row[mid] < target) lo = mid + 1;
      else hi = mid - 1;                      @@ ]]
    }
  }
  return false;                               @@ n rows × log₂ n = O(n log n).
}`,
    python: `def contains(m, target):
    for row in m:                             @@ [n] Each of the n rows.
        lo, hi = 0, len(row) - 1              @@ Three indexes: O(1) space.
        while lo <= hi:                       @@ [log n] Binary search in the row: log₂ n passes.
            mid = (lo + hi) // 2
            if row[mid] == target:
                return True
            if row[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1                  @@ ]]
    return False                              @@ n rows × log₂ n = O(n log n).`,
    c: `bool contains(const int *m, int n, int target) {
  for (int r = 0; r < n; r++) {               @@ [n] Each of the n rows.
    int lo = 0, hi = n - 1;                   @@ Three indexes: O(1) space.
    while (lo <= hi) {                        @@ [log n] Binary search in the row: log₂ n passes.
      int mid = lo + (hi - lo) / 2;
      int v = m[r * n + mid];
      if (v == target) return true;
      if (v < target) lo = mid + 1;
      else hi = mid - 1;                      @@ ]]
    }
  }
  return false;                               @@ n rows × log₂ n = O(n log n).
}`,
  },
  fn: "contains",
  tests: [{ args: [[[1, 4], [2, 5]], 5], expected: true }, { args: [[[1, 4], [2, 5]], 3], expected: false }, { args: [[], 1], expected: false }],
  gen: (n) => [Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j)), -1],
  sizes: [64, 128, 256, 512],
};
