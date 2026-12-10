export default {
  id: "triple-loop",
  title: "Matrix multiply",
  difficulty: "medium",
  n: "n is the side length of the two n × n matrices.",
  time: "n3",
  space: "n2",
  summary: "Three nested loops of n each: n³ multiply-adds. The result matrix has n × n cells.",
  code: {
    js: `function multiply(a, b) {
  const n = a.length;
  const c = Array.from({ length: n }, () => new Array(n).fill(0));  @@ The result has n × n cells: O(n²) space.
  for (let i = 0; i < n; i++) {              @@ [n] Rows.
    for (let j = 0; j < n; j++) {            @@ [n] Columns.
      for (let k = 0; k < n; k++) {          @@ [n] One dot product of length n per cell.
        c[i][j] += a[i][k] * b[k][j];        @@ Runs n × n × n times. ]]]
      }
    }
  }
  return c;
}`,
    python: `def multiply(a, b):
    n = len(a)
    c = [[0] * n for _ in range(n)]          @@ The result has n × n cells: O(n²) space.
    for i in range(n):                       @@ [n] Rows.
        for j in range(n):                   @@ [n] Columns.
            for k in range(n):               @@ [n] One dot product of length n per cell.
                c[i][j] += a[i][k] * b[k][j] @@ Runs n × n × n times. ]]]
    return c`,
    c: `double *multiply(const double *a, const double *b, int n) {
  double *c = calloc((size_t)n * n, sizeof *c);   @@ The result has n × n cells, zeroed: O(n²) space.
  for (int i = 0; i < n; i++) {              @@ [n] Rows.
    for (int j = 0; j < n; j++) {            @@ [n] Columns.
      for (int k = 0; k < n; k++) {          @@ [n] One dot product of length n per cell.
        c[i * n + j] += a[i * n + k] * b[k * n + j];  @@ Runs n × n × n times. ]]]
      }
    }
  }
  return c;                                  @@ Row-major: cell (i, j) lives at i * n + j.
}`,
  },
};
