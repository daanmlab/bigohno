export default {
  id: "gcd-euclid",
  title: "Greatest common divisor",
  difficulty: "medium",
  n: "n is the larger of a and b.",
  time: "logn",
  space: "1",
  summary: "a % b is less than half of a whenever b ≤ a, so every two passes at least halve the larger number: O(log n). The worst case is two neighbouring Fibonacci numbers.",
  code: {
    js: `function gcd(a, b) {
  while (b !== 0) {                           @@ [log n] Every two passes at least halve the larger number.
    const r = a % b;                          @@ The remainder is smaller than b.
    a = b;
    b = r;                                    @@ ]
  }
  return a;                                   @@ Three numbers: O(1) space.
}`,
    python: `def gcd(a, b):
    while b != 0:                             @@ [log n] Every two passes at least halve the larger number.
        a, b = b, a % b                       @@ The remainder is smaller than b. ]
    return a                                  @@ Two numbers: O(1) space.`,
    c: `long gcd(long a, long b) {
  while (b != 0) {                            @@ [log n] Every two passes at least halve the larger number.
    long r = a % b;                           @@ The remainder is smaller than b.
    a = b;
    b = r;                                    @@ ]
  }
  return a;                                   @@ Three numbers: O(1) space.
}`,
  },
  fn: "gcd",
  tests: [{ args: [12, 18], expected: 6 }, { args: [17, 5], expected: 1 }, { args: [0, 7], expected: 7 }, { args: [7, 0], expected: 7 }],
  // Neighbouring Fibonacci numbers: the slowest pair.
  gen: (n) => { let a = 1, b = 1; while (b < n) { const t = a + b; a = b; b = t; } return [b, a]; },
  sizes: [1000, 100000, 10000000, 1000000000, 100000000000000],
};
