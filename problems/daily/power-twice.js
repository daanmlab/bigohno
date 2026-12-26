export default {
  id: "power-twice",
  title: "Fast power, called twice",
  difficulty: "hard",
  n: "n is the exponent.",
  time: "n",
  space: "logn",
  summary: "Halving n gives log₂ n levels, but every call makes two calls, so level k has 2ᵏ calls. 2^(log₂ n) = n: O(n) time. The stack is only log₂ n deep: O(log n) space.",
  code: {
    js: `function power(x, n) {
  if (n === 0) return 1;
  const half = Math.floor(n / 2);             @@ The stack is log₂ n calls deep: O(log n) space.
  const p = power(x, half) * power(x, half);  @@ Two calls on n/2. The doubling cancels the halving: 2^(log₂ n) = n calls.
  return n % 2 === 0 ? p : p * x;
}`,
    python: `def power(x, n):
    if n == 0:
        return 1
    half = n // 2                             @@ The stack is log₂ n calls deep: O(log n) space.
    p = power(x, half) * power(x, half)       @@ Two calls on n/2. The doubling cancels the halving: 2^(log₂ n) = n calls.
    return p if n % 2 == 0 else p * x`,
    c: `double power(double x, int n) {
  if (n == 0) return 1;
  int half = n / 2;                           @@ The stack is log₂ n calls deep: O(log n) space.
  double p = power(x, half) * power(x, half); @@ Two calls on n/2. The doubling cancels the halving: 2^(log₂ n) = n calls.
  return n % 2 == 0 ? p : p * x;
}`,
  },
  fn: "power",
  tests: [{ args: [2, 10], expected: 1024 }, { args: [3, 0], expected: 1 }, { args: [2, 5], expected: 32 }],
  gen: (n) => [1, n],
  sizes: [1000, 4000, 16000, 64000, 256000],
};
