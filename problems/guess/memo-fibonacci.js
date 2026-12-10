export default {
  id: "memo-fibonacci",
  title: "Fibonacci with a memo",
  difficulty: "medium",
  n: "n is the index of the Fibonacci number.",
  time: "n",
  space: "n",
  summary: "The memo makes each fib(k) compute once, so there are about 2n calls in total. The memo holds n entries, and the stack is n deep.",
  code: {
    js: `function fib(n, memo = new Map()) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);       @@ A repeat call returns at once: O(1) with a hash map.
  const value = fib(n - 1, memo) + fib(n - 2, memo);  @@ Each k from 2 to n is computed once: O(n) calls that do real work.
  memo.set(n, value);                        @@ The memo grows to n entries: O(n) space.
  return value;
}`,
    python: `def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n in memo:                            @@ A repeat call returns at once: O(1) with a dict.
        return memo[n]
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)  @@ Each k from 2 to n is computed once. The memo grows to n entries.
    return memo[n]                           @@ Time O(n). Space O(n) for the memo plus O(n) stack depth.`,
    c: `long fibMemo(int n, long *memo) {
  if (n < 2) return n;
  if (memo[n]) return memo[n];               @@ A repeat call returns at once: one array read, O(1).
  memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);  @@ Each k from 2 to n is computed once: O(n) calls that do real work.
  return memo[n];
}

long fib(int n) {
  long *memo = calloc(n + 1, sizeof *memo);  @@ n + 1 slots, all 0: O(n) space.
  long value = fibMemo(n, memo);             @@ The recursion is n frames deep: O(n) stack too.
  free(memo);
  return value;
}`,
  },
};
