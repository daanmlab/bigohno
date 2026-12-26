export default {
  id: "times-table",
  title: "Times table",
  difficulty: "medium",
  n: "n is the size of the table.",
  time: "n2",
  space: "n2",
  summary: "n rows of n products, all kept: O(n²) time and O(n²) space.",
  code: {
    js: `function table(n) {
  const rows = [];                            @@ n rows of n numbers: O(n²) space.
  for (let i = 1; i <= n; i++) {              @@ [n] Each row.
    const row = [];
    for (let j = 1; j <= n; j++) {            @@ [n] Each column.
      row.push(i * j);                        @@ ]
    }
    rows.push(row);                           @@ ]
  }
  return rows;                                @@ n × n = O(n²) time.
}`,
    python: `def table(n):
    rows = []                                 @@ n rows of n numbers: O(n²) space.
    for i in range(1, n + 1):                 @@ [n] Each row.
        row = []
        for j in range(1, n + 1):             @@ [n] Each column.
            row.append(i * j)                 @@ ]
        rows.append(row)                      @@ ]
    return rows                               @@ n × n = O(n²) time.`,
    c: `int *table(int n) {
  int *t = malloc((size_t)n * n * sizeof *t); @@ n rows of n numbers: O(n²) space.
  for (int i = 1; i <= n; i++) {              @@ [n] Each row.
    for (int j = 1; j <= n; j++) {            @@ [n] Each column.
      t[(i - 1) * n + (j - 1)] = i * j;       @@ ]
    }                                         @@ ]
  }
  return t;                                   @@ n × n = O(n²) time.
}`,
  },
  fn: "table",
  tests: [{ args: [2], expected: [[1, 2], [2, 4]] }, { args: [0], expected: [] }],
  gen: (n) => [n],
  sizes: [50, 100, 200, 400],
};
