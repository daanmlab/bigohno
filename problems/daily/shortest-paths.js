export default {
  id: "shortest-paths",
  title: "Shortest paths between all pairs",
  difficulty: "medium",
  n: "w is an n × n table of edge weights.",
  time: "n3",
  space: "n2",
  summary: "Every node k is tried as a stop on every path from i to j: n × n × n checks, O(n³). The distance table holds n² numbers: O(n²) space.",
  code: {
    js: `function shortestPaths(w) {
  const n = w.length;
  const d = w.map((row) => row.slice());      @@ A copy of the n × n table: O(n²) space.
  for (let k = 0; k < n; k++) {               @@ [n] Each node as a possible stop.
    for (let i = 0; i < n; i++) {             @@ [n] Each start.
      for (let j = 0; j < n; j++) {           @@ [n] Each end.
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];  @@ ]]]
      }
    }
  }
  return d;                                   @@ n × n × n = O(n³) time.
}`,
    python: `def shortest_paths(w):
    n = len(w)
    d = [row[:] for row in w]                 @@ A copy of the n × n table: O(n²) space.
    for k in range(n):                        @@ [n] Each node as a possible stop.
        for i in range(n):                    @@ [n] Each start.
            for j in range(n):                @@ [n] Each end.
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]  @@ ]]]
    return d                                  @@ n × n × n = O(n³) time.`,
    c: `long *shortest_paths(const long *w, int n) {
  long *d = malloc((size_t)n * n * sizeof *d);  @@ A copy of the n × n table: O(n²) space.
  memcpy(d, w, (size_t)n * n * sizeof *d);
  for (int k = 0; k < n; k++) {               @@ [n] Each node as a possible stop.
    for (int i = 0; i < n; i++) {             @@ [n] Each start.
      for (int j = 0; j < n; j++) {           @@ [n] Each end.
        long via = d[i * n + k] + d[k * n + j];
        if (via < d[i * n + j]) d[i * n + j] = via;  @@ ]]]
      }
    }
  }
  return d;                                   @@ n × n × n = O(n³) time.
}`,
  },
  fn: "shortestPaths",
  tests: [{ args: [[[0, 4, 1e9], [1e9, 0, 1], [2, 1e9, 0]]], expected: [[0, 4, 5], [3, 0, 1], [2, 6, 0]] }, { args: [[[0]]], expected: [[0]] }],
  gen: (n, rand) => [Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 1 + rand(100))))],
  sizes: [8, 16, 24, 32, 48],
};
