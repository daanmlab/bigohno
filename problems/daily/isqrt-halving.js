export default {
  id: "isqrt-halving",
  title: "Square root by halving",
  difficulty: "medium",
  n: "n is the input number.",
  time: "logn",
  space: "1",
  summary: "Each pass halves the range from 0 to n, so it takes log₂ n passes to close in on √n.",
  code: {
    js: `function isqrt(n) {
  let lo = 0;                                 @@ Two bounds: O(1) space.
  let hi = n;
  while (lo < hi) {                           @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
    const mid = Math.floor((lo + hi + 1) / 2);
    if (mid * mid <= n) lo = mid;             @@ mid is small enough: drop the lower half.
    else hi = mid - 1;                        @@ mid is too big: drop the upper half. ]
  }
  return lo;
}`,
    python: `def isqrt(n):
    lo, hi = 0, n                             @@ Two bounds: O(1) space.
    while lo < hi:                            @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
        mid = (lo + hi + 1) // 2
        if mid * mid <= n:
            lo = mid                          @@ mid is small enough: drop the lower half.
        else:
            hi = mid - 1                      @@ mid is too big: drop the upper half. ]
    return lo`,
    c: `long long isqrt(long long n) {
  long long lo = 0;                           @@ Two bounds: O(1) space.
  long long hi = n < 3037000499LL ? n : 3037000499LL;
  while (lo < hi) {                           @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
    long long mid = lo + (hi - lo + 1) / 2;
    if (mid * mid <= n) lo = mid;             @@ mid is small enough: drop the lower half.
    else hi = mid - 1;                        @@ mid is too big: drop the upper half. ]
  }
  return lo;
}`,
  },
  fn: "isqrt",
  tests: [{ args: [0], expected: 0 }, { args: [1], expected: 1 }, { args: [15], expected: 3 }, { args: [16], expected: 4 }, { args: [1000000], expected: 1000 }],
  gen: (n) => [n],
  sizes: [1000, 100000, 10000000, 1000000000],
};
