export default {
  id: "doubling-loop",
  title: "Doubling counter",
  difficulty: "easy",
  n: "n is a positive integer.",
  time: "logn",
  space: "1",
  summary: "i doubles every pass: 1, 2, 4, 8 … It passes n after about log₂ n steps.",
  code: {
    js: `function countDoublings(n) {
  let steps = 0;
  for (let i = 1; i < n; i *= 2) {    @@ [log n] i grows 1, 2, 4, 8 …, so it needs log₂ n passes to reach n.
    steps++;                          @@ Constant work per pass. ]
  }
  return steps;                       @@ Two counters only: O(1) space.
}`,
    python: `def count_doublings(n):
    steps = 0
    i = 1
    while i < n:                      @@ [log n] i grows 1, 2, 4, 8 …, so it needs log₂ n passes to reach n.
        steps += 1                    @@ Constant work per pass.
        i *= 2                        @@ Multiplying, not adding, is what makes it logarithmic. ]
    return steps                      @@ Two counters only: O(1) space.`,
    c: `int countDoublings(int n) {
  int steps = 0;
  for (long i = 1; i < n; i *= 2) {   @@ [log n] i grows 1, 2, 4, 8 …, so it needs log₂ n passes to reach n.
    steps++;                          @@ Constant work per pass. ]
  }
  return steps;                       @@ Two counters only: O(1) space.
}`,
  },
};
