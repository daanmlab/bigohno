export default {
  id: "harmonic-steps",
  title: "Inner loop that steps by i",
  difficulty: "hard",
  n: "n is the input number.",
  time: "nlogn",
  space: "1",
  summary: "The inner loop runs n/i times: n/1 + n/2 + n/3 + … + n/n. That sum is n × (1 + 1/2 + … + 1/n) ≈ n ln n: O(n log n), not O(n²).",
  code: {
    js: `function harmonic(n) {
  let count = 0;                              @@ One counter: O(1) space.
  for (let i = 1; i <= n; i++) {              @@ [n] n passes of the outer loop.
    for (let j = 0; j < n; j += i) {          @@ [n/i] Steps by i: n/i passes, fewer as i grows.
      count++;                                @@ ]]
    }
  }
  return count;                               @@ n/1 + n/2 + … + n/n ≈ n ln n = O(n log n).
}`,
    python: `def harmonic(n):
    count = 0                                 @@ One counter: O(1) space.
    for i in range(1, n + 1):                 @@ [n] n passes of the outer loop.
        for j in range(0, n, i):              @@ [n/i] Steps by i: n/i passes, fewer as i grows.
            count += 1                        @@ ]]
    return count                              @@ n/1 + n/2 + … + n/n ≈ n ln n = O(n log n).`,
    c: `long harmonic(int n) {
  long count = 0;                             @@ One counter: O(1) space.
  for (int i = 1; i <= n; i++) {              @@ [n] n passes of the outer loop.
    for (int j = 0; j < n; j += i) {          @@ [n/i] Steps by i: n/i passes, fewer as i grows.
      count++;                                @@ ]]
    }
  }
  return count;                               @@ n/1 + n/2 + … + n/n ≈ n ln n = O(n log n).
}`,
  },
  fn: "harmonic",
  tests: [{ args: [1], expected: 1 }, { args: [4], expected: 9 }, { args: [0], expected: 0 }],
  gen: (n) => [n],
  sizes: [1000, 2000, 4000, 8000, 16000, 32000],
};
