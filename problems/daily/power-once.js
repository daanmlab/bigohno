export default {
  id: "power-once",
  title: "Fast power by halving",
  difficulty: "medium",
  n: "n is the exponent.",
  time: "logn",
  space: "logn",
  summary: "Each call halves n and makes one call: log₂ n calls. Each call waits on the stack for the next: O(log n) space.",
  code: {
    js: `function power(x, n) {
  if (n === 0) return 1;
  const p = power(x, Math.floor(n / 2));      @@ One call on n/2: log₂ n calls, all on the stack at once. O(log n) time and space.
  return n % 2 === 0 ? p * p : p * p * x;     @@ Reuse p instead of calling twice.
}`,
    python: `def power(x, n):
    if n == 0:
        return 1
    p = power(x, n // 2)                      @@ One call on n/2: log₂ n calls, all on the stack at once. O(log n) time and space.
    return p * p if n % 2 == 0 else p * p * x @@ Reuse p instead of calling twice.`,
    c: `double power(double x, int n) {
  if (n == 0) return 1;
  double p = power(x, n / 2);                 @@ One call on n/2: log₂ n calls, all on the stack at once. O(log n) time and space.
  return n % 2 == 0 ? p * p : p * p * x;      @@ Reuse p instead of calling twice.
}`,
  },
  fn: "power",
  tests: [{ args: [2, 10], expected: 1024 }, { args: [3, 0], expected: 1 }, { args: [2, 5], expected: 32 }],
  gen: (n) => [1, n],
  sizes: [1000, 100000, 10000000, 1000000000],
};
