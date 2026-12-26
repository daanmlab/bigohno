export default {
  id: "clear-lowest-bit",
  title: "Count bits by clearing the lowest",
  difficulty: "medium",
  n: "n is the input number.",
  time: "logn",
  space: "1",
  summary: "Each pass clears one set bit. A number n has at most log₂ n + 1 bits, so the loop runs O(log n) times.",
  code: {
    js: `function bits(n) {
  let count = 0;                      @@ One counter: O(1) space.
  while (n !== 0) {                   @@ [log n] Each pass clears one set bit. n has at most log₂ n + 1 bits.
    n &= n - 1;                       @@ Drops the lowest set bit.
    count++;                          @@ ]
  }
  return count;
}`,
    python: `def bits(n):
    count = 0                         @@ One counter: O(1) space.
    while n != 0:                     @@ [log n] Each pass clears one set bit. n has at most log₂ n + 1 bits.
        n &= n - 1                    @@ Drops the lowest set bit.
        count += 1                    @@ ]
    return count`,
    c: `int bits(unsigned n) {
  int count = 0;                      @@ One counter: O(1) space.
  while (n != 0) {                    @@ [log n] Each pass clears one set bit. n has at most log₂ n + 1 bits.
    n &= n - 1;                       @@ Drops the lowest set bit.
    count++;                          @@ ]
  }
  return count;
}`,
  },
  fn: "bits",
  tests: [{ args: [0], expected: 0 }, { args: [1], expected: 1 }, { args: [7], expected: 3 }, { args: [8], expected: 1 }, { args: [255], expected: 8 }],
  gen: (n) => [n],
  // All ones: the worst case, one pass per bit.
  sizes: [2 ** 4 - 1, 2 ** 8 - 1, 2 ** 12 - 1, 2 ** 16 - 1, 2 ** 20 - 1, 2 ** 24 - 1, 2 ** 30 - 1],
};
