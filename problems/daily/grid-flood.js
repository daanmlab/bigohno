export default {
  id: "grid-flood",
  title: "Flood fill a grid",
  difficulty: "medium",
  n: "grid is n × n; 0 is open, 1 is a wall.",
  time: "n2",
  space: "n2",
  summary: "The grid has n² cells, and each enters the queue at most once with 4 neighbour checks: O(n²) time. The seen flags and the queue hold up to n² cells: O(n²) space.",
  code: {
    js: `function reachable(grid) {
  const n = grid.length;
  const seen = Array.from({ length: n }, () => new Array(n).fill(false));  @@ n × n flags: O(n²) space.
  const queue = [[0, 0]];                     @@ Can hold up to n² cells.
  seen[0][0] = true;
  let head = 0;
  while (head < queue.length) {               @@ [n²] Each cell enters the queue once: up to n² passes.
    const [r, c] = queue[head++];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {  @@ [4] Four neighbours: a constant.
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr][nc] && grid[nr][nc] === 0) {
        seen[nr][nc] = true;
        queue.push([nr, nc]);
      }                                       @@ ]]
    }
  }
  return queue.length;                        @@ 4 × n² = O(n²).
}`,
    python: `def reachable(grid):
    n = len(grid)
    seen = [[False] * n for _ in range(n)]    @@ n × n flags: O(n²) space.
    queue = [(0, 0)]                          @@ Can hold up to n² cells.
    seen[0][0] = True
    head = 0
    while head < len(queue):                  @@ [n²] Each cell enters the queue once: up to n² passes.
        r, c = queue[head]
        head += 1
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):  @@ [4] Four neighbours: a constant.
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and not seen[nr][nc] and grid[nr][nc] == 0:
                seen[nr][nc] = True
                queue.append((nr, nc))        @@ ]]
    return len(queue)                         @@ 4 × n² = O(n²).`,
    c: `int reachable(const int *grid, int n) {
  bool *seen = calloc((size_t)n * n, 1);      @@ n × n flags: O(n²) space.
  int *queue = malloc((size_t)n * n * sizeof *queue);  @@ Can hold up to n² cells.
  int head = 0, tail = 0;
  const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
  queue[tail++] = 0;
  seen[0] = true;
  while (head < tail) {                       @@ [n²] Each cell enters the queue once: up to n² passes.
    int r = queue[head] / n, c = queue[head] % n;
    head++;
    for (int k = 0; k < 4; k++) {             @@ [4] Four neighbours: a constant.
      int nr = r + dr[k], nc = c + dc[k];
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr * n + nc] && grid[nr * n + nc] == 0) {
        seen[nr * n + nc] = true;
        queue[tail++] = nr * n + nc;
      }                                       @@ ]]
    }
  }
  free(seen);
  free(queue);
  return tail;                                @@ 4 × n² = O(n²).
}`,
  },
  fn: "reachable",
  tests: [{ args: [[[0, 0], [0, 0]]], expected: 4 }, { args: [[[0, 1], [1, 0]]], expected: 1 }, { args: [[[0]]], expected: 1 }, { args: [[[0, 0, 1], [1, 0, 1], [0, 0, 0]]], expected: 6 }],
  gen: (n) => [Array.from({ length: n }, () => new Array(n).fill(0))],
  sizes: [10, 20, 40, 60, 80],
};
