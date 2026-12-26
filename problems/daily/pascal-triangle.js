export default {
  id: "pascal-triangle",
  title: "Pascal's triangle",
  difficulty: "medium",
  n: "n is the number of rows.",
  time: "n2",
  space: "n2",
  summary: "Row i has i + 1 numbers, and every row is kept. 1 + 2 + … + n = O(n²) for both time and space.",
  code: {
    js: `function pascal(n) {
  const rows = [];                            @@ Every row is kept: 1 + 2 + … + n numbers, O(n²) space.
  for (let i = 0; i < n; i++) {               @@ [n] One row per pass.
    const row = new Array(i + 1).fill(1);
    for (let j = 1; j < i; j++) {             @@ [i] Row i has i + 1 entries.
      row[j] = rows[i - 1][j - 1] + rows[i - 1][j];  @@ ]
    }
    rows.push(row);                           @@ ]
  }
  return rows;                                @@ 1 + 2 + … + n = O(n²) time.
}`,
    python: `def pascal(n):
    rows = []                                 @@ Every row is kept: 1 + 2 + … + n numbers, O(n²) space.
    for i in range(n):                        @@ [n] One row per pass.
        row = [1] * (i + 1)
        for j in range(1, i):                 @@ [i] Row i has i + 1 entries.
            row[j] = rows[i - 1][j - 1] + rows[i - 1][j]  @@ ]
        rows.append(row)                      @@ ]
    return rows                               @@ 1 + 2 + … + n = O(n²) time.`,
    c: `double **pascal(int n) {
  double **rows = malloc(n * sizeof *rows);   @@ Every row is kept: 1 + 2 + … + n numbers, O(n²) space.
  for (int i = 0; i < n; i++) {               @@ [n] One row per pass.
    rows[i] = malloc((i + 1) * sizeof **rows);
    rows[i][0] = rows[i][i] = 1;
    for (int j = 1; j < i; j++) {             @@ [i] Row i has i + 1 entries.
      rows[i][j] = rows[i - 1][j - 1] + rows[i - 1][j];  @@ ]
    }                                         @@ ]
  }
  return rows;                                @@ 1 + 2 + … + n = O(n²) time.
}`,
  },
  fn: "pascal",
  tests: [{ args: [4], expected: [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]] }, { args: [0], expected: [] }],
  gen: (n) => [n],
  sizes: [50, 100, 200, 400],
};
