export default {
  id: "fibonacci",
  title: "Fibonacci",
  difficulty: "medium",
  fn: "fib",
  task: "Return the n-th Fibonacci number (fib(0) = 0, fib(1) = 1).",
  n: "n is the index.",
  from: { time: "2n", space: "n" },
  target: { time: "n", space: "1" },
  start: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}`,
  reference: `function fib(n) {
  let prev = 0;                               @@ fib(k − 1)
  let curr = 1;                               @@ fib(k). Two numbers, no stack: O(1) space.
  if (n === 0) return 0;
  for (let k = 1; k < n; k++) {               @@ [n] Walk up from the bottom, one step per index.
    const next = prev + curr;
    prev = curr;
    curr = next;                              @@ ]
  }
  return curr;                                @@ O(n) time instead of O(2ⁿ).
}`,
  explanation: "The recursive version recomputes the same small values again and again. Build up from fib(0) and keep only the last two values.",
  tests: [
    { args: [0], expected: 0 },
    { args: [1], expected: 1 },
    { args: [2], expected: 1 },
    { args: [10], expected: 55 },
    { args: [20], expected: 6765 },
  ],
  sizes: [12, 15, 18, 21, 24],
  gen: (n) => [n],
};
