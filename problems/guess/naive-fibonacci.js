export default {
  id: "naive-fibonacci",
  title: "Naive Fibonacci",
  difficulty: "medium",
  n: "n is the index of the Fibonacci number.",
  time: "2n",
  space: "n",
  summary: "Every call makes two more calls, so the call tree roughly doubles per level: O(2ⁿ). Only one path of the tree is on the stack at a time, n frames deep: O(n) space.",
  code: {
    js: `function fib(n) {
  if (n < 2) return n;                @@ Base case: the leaves of the call tree.
  return fib(n - 1) + fib(n - 2);     @@ Two recursive calls per call: the tree branches twice per level, about 2ⁿ calls.
}                                     @@ The deepest chain is fib(n) → fib(n−1) → … → fib(1): n stack frames.`,
    python: `def fib(n):
    if n < 2:                         @@ Base case: the leaves of the call tree.
        return n
    return fib(n - 1) + fib(n - 2)    @@ Two recursive calls per call: the tree branches twice per level, about 2ⁿ calls.
                                      @@ The deepest chain is fib(n) → fib(n−1) → … → fib(1): n stack frames.`,
    c: `long fib(int n) {
  if (n < 2) return n;                @@ Base case: the leaves of the call tree.
  return fib(n - 1) + fib(n - 2);     @@ Two recursive calls per call: the tree branches twice per level, about 2ⁿ calls.
}                                     @@ The deepest chain is fib(n) → fib(n−1) → … → fib(1): n stack frames.`,
  },
};
