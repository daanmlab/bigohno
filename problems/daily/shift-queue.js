export default {
  id: "shift-queue",
  title: "Drain a queue from the front",
  difficulty: "hard",
  n: "n is the length of queue.",
  time: "n2",
  space: "1",
  summary: "Taking the first element moves every remaining element one place left. n + (n − 1) + … + 1 moves = O(n²). Nothing new is stored: O(1) space.",
  langSummary: { python: "pop(0) moves every remaining element one place left. n + (n − 1) + … + 1 moves = O(n²). Nothing new is stored: O(1) space.", c: "memmove shifts every remaining element one place left. n + (n − 1) + … + 1 moves = O(n²). Nothing new is stored: O(1) space." },
  code: {
    js: `function drain(queue) {
  let total = 0;                              @@ One running total: O(1) space.
  while (queue.length > 0) {                  @@ [n] One pass per element.
    total += queue.shift();                   @@ shift moves every remaining element one place left: O(n) per call. ]
  }
  return total;                               @@ n + (n − 1) + … + 1 = O(n²).
}`,
    python: `def drain(queue):
    total = 0                                 @@ One running total: O(1) space.
    while queue:                              @@ [n] One pass per element.
        total += queue.pop(0)                 @@ pop(0) moves every remaining element one place left: O(n) per call. ]
    return total                              @@ n + (n − 1) + … + 1 = O(n²).`,
    c: `long drain(int *queue, int n) {
  long total = 0;                             @@ One running total: O(1) space.
  while (n > 0) {                             @@ [n] One pass per element.
    total += queue[0];
    memmove(queue, queue + 1, (n - 1) * sizeof *queue);  @@ Moves every remaining element one place left: O(n) per call.
    n--;                                      @@ ]
  }
  return total;                               @@ n + (n − 1) + … + 1 = O(n²).
}`,
  },
  fn: "drain",
  tests: [{ args: [[1, 2, 3]], expected: 6 }, { args: [[]], expected: 0 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100))],
  sizes: [500, 1000, 2000, 4000],
};
