export default {
  id: "pascal-row",
  title: "One row of Pascal's triangle",
  difficulty: "hard",
  n: "n is the row number.",
  time: "n2",
  space: "n",
  summary: "The work is still 1 + 2 + … + n additions: O(n²) time. But one row is rewritten in place, so only n + 1 numbers are ever kept: O(n) space.",
  code: {
    js: `function pascalRow(n) {
  const row = new Array(n + 1).fill(0);       @@ One row of n + 1 numbers, reused: O(n) space.
  row[0] = 1;
  for (let i = 1; i <= n; i++) {              @@ [n] Turns row i − 1 into row i, in place.
    for (let j = i; j > 0; j--) {             @@ [i] Right to left, so row[j − 1] still holds the old value.
      row[j] += row[j - 1];                   @@ ]]
    }
  }
  return row;                                 @@ O(n²) time, but only O(n) space.
}`,
    python: `def pascal_row(n):
    row = [0] * (n + 1)                       @@ One row of n + 1 numbers, reused: O(n) space.
    row[0] = 1
    for i in range(1, n + 1):                 @@ [n] Turns row i − 1 into row i, in place.
        for j in range(i, 0, -1):             @@ [i] Right to left, so row[j − 1] still holds the old value.
            row[j] += row[j - 1]              @@ ]]
    return row                                @@ O(n²) time, but only O(n) space.`,
    c: `double *pascal_row(int n) {
  double *row = calloc(n + 1, sizeof *row);   @@ One row of n + 1 numbers, reused: O(n) space.
  row[0] = 1;
  for (int i = 1; i <= n; i++) {              @@ [n] Turns row i − 1 into row i, in place.
    for (int j = i; j > 0; j--) {             @@ [i] Right to left, so row[j − 1] still holds the old value.
      row[j] += row[j - 1];                   @@ ]]
    }
  }
  return row;                                 @@ O(n²) time, but only O(n) space.
}`,
  },
  fn: "pascalRow",
  tests: [{ args: [4], expected: [1, 4, 6, 4, 1] }, { args: [0], expected: [1] }],
  gen: (n) => [n],
  sizes: [100, 200, 400, 800],
};
