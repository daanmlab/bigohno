export default {
  id: "nested-doubling",
  title: "Linear outside, doubling inside",
  difficulty: "medium",
  n: "n is a positive integer.",
  time: "nlogn",
  space: "1",
  summary: "Multiply the loops: the outer runs n times, the inner log₂ n times. n × log n.",
  code: {
    js: `function work(n) {
  let ticks = 0;
  for (let i = 0; i < n; i++) {         @@ [n] Outer loop: n passes.
    for (let j = 1; j < n; j *= 2) {    @@ [log n] Inner loop doubles j: log₂ n passes.
      ticks++;                          @@ Runs n × log₂ n times. ]]
    }
  }
  return ticks;                         @@ Two counters: O(1) space.
}`,
    python: `def work(n):
    ticks = 0
    for i in range(n):                  @@ [n] Outer loop: n passes.
        j = 1
        while j < n:                    @@ [log n] Inner loop doubles j: log₂ n passes.
            ticks += 1                  @@ Runs n × log₂ n times.
            j *= 2                      @@ ]]
    return ticks                        @@ Two counters: O(1) space.`,
    c: `long work(int n) {
  long ticks = 0;
  for (int i = 0; i < n; i++) {           @@ [n] Outer loop: n passes.
    for (long j = 1; j < n; j *= 2) {     @@ [log n] Inner loop doubles j: log₂ n passes.
      ticks++;                            @@ Runs n × log₂ n times. ]]
    }
  }
  return ticks;                           @@ Two counters: O(1) space.
}`,
  },
};
