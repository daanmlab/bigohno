export default {
  id: "transpose-in-place",
  title: "Transpose in place",
  difficulty: "medium",
  n: "m is an n × n matrix.",
  time: "n2",
  space: "1",
  summary: "Every cell above the diagonal swaps once with its mirror: n(n − 1)/2 swaps, O(n²). The swaps reuse the matrix: O(1) extra space.",
  code: {
    js: `function transpose(m) {
  for (let i = 0; i < m.length; i++) {        @@ [n] Each row.
    for (let j = i + 1; j < m.length; j++) {  @@ [n] Only cells right of the diagonal: n(n − 1)/2 swaps.
      const t = m[i][j];                      @@ One temporary: O(1) extra space.
      m[i][j] = m[j][i];
      m[j][i] = t;                            @@ ]]
    }
  }
  return m;                                   @@ O(n²) time.
}`,
    python: `def transpose(m):
    for i in range(len(m)):                   @@ [n] Each row.
        for j in range(i + 1, len(m)):        @@ [n] Only cells right of the diagonal: n(n − 1)/2 swaps.
            m[i][j], m[j][i] = m[j][i], m[i][j]  @@ A swap in place: O(1) extra space. ]]
    return m                                  @@ O(n²) time.`,
    c: `void transpose(int *m, int n) {
  for (int i = 0; i < n; i++) {               @@ [n] Each row.
    for (int j = i + 1; j < n; j++) {         @@ [n] Only cells right of the diagonal: n(n − 1)/2 swaps.
      int t = m[i * n + j];                   @@ One temporary: O(1) extra space.
      m[i * n + j] = m[j * n + i];
      m[j * n + i] = t;                       @@ ]]
    }
  }
}                                             @@ O(n²) time.`,
  },
  fn: "transpose",
  tests: [{ args: [[[1, 2], [3, 4]]], expected: [[1, 3], [2, 4]] }, { args: [[[7]]], expected: [[7]] }],
  gen: (n, rand) => [Array.from({ length: n }, () => Array.from({ length: n }, () => rand(10)))],
  sizes: [25, 50, 100, 200],
};
