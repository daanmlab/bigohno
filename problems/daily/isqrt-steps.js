export default {
  id: "isqrt-steps",
  title: "Square root by stepping",
  difficulty: "medium",
  n: "n is the input number.",
  time: "sqrtn",
  space: "1",
  summary: "r climbs by one until r² passes n. That takes about √n steps, not n.",
  code: {
    js: `function isqrt(n) {
  let r = 0;                          @@ One counter: O(1) space.
  while ((r + 1) * (r + 1) <= n) {    @@ [√n] Stops once (r + 1)² passes n: about √n passes.
    r++;                              @@ ]
  }
  return r;
}`,
    python: `def isqrt(n):
    r = 0                             @@ One counter: O(1) space.
    while (r + 1) * (r + 1) <= n:     @@ [√n] Stops once (r + 1)² passes n: about √n passes.
        r += 1                        @@ ]
    return r`,
    c: `long isqrt(long n) {
  long r = 0;                         @@ One counter: O(1) space.
  while ((r + 1) * (r + 1) <= n) {    @@ [√n] Stops once (r + 1)² passes n: about √n passes.
    r++;                              @@ ]
  }
  return r;
}`,
  },
  fn: "isqrt",
  tests: [{ args: [0], expected: 0 }, { args: [1], expected: 1 }, { args: [15], expected: 3 }, { args: [16], expected: 4 }, { args: [1000000], expected: 1000 }],
  gen: (n) => [n],
  sizes: [10000, 100000, 1000000, 10000000, 100000000],
};
