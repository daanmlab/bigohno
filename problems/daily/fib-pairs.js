export default {
  id: "fib-pairs",
  title: "Fibonacci, returned in pairs",
  difficulty: "hard",
  n: "n is the index.",
  time: "n",
  space: "n",
  summary: "It looks like the slow Fibonacci, but each call makes one call, not two: n calls, O(n) time. The calls wait on the stack, n deep: O(n) space.",
  code: {
    js: `function fib(n) {
  return pair(n)[0];
}

function pair(n) {                            @@ Each call waits for the next: n calls deep, O(n) space.
  if (n === 0) return [0, 1];
  const [a, b] = pair(n - 1);                 @@ One call, not two: n calls in total, O(n) time.
  return [b, a + b];                          @@ Returns fib(n) and fib(n + 1) together.
}`,
    python: `def fib(n):
    return pair(n)[0]

def pair(n):                                  @@ Each call waits for the next: n calls deep, O(n) space.
    if n == 0:
        return (0, 1)
    a, b = pair(n - 1)                        @@ One call, not two: n calls in total, O(n) time.
    return (b, a + b)                         @@ Returns fib(n) and fib(n + 1) together.`,
    c: `struct pair { double a, b; };

static struct pair pair(int n) {              @@ Each call waits for the next: n calls deep, O(n) space.
  if (n == 0) return (struct pair){0, 1};
  struct pair p = pair(n - 1);                @@ One call, not two: n calls in total, O(n) time.
  return (struct pair){p.b, p.a + p.b};       @@ Returns fib(n) and fib(n + 1) together.
}

double fib(int n) {
  return pair(n).a;
}`,
  },
  fn: "fib",
  tests: [{ args: [0], expected: 0 }, { args: [1], expected: 1 }, { args: [10], expected: 55 }, { args: [20], expected: 6765 }],
  gen: (n) => [n],
  sizes: [250, 500, 1000, 2000],
};
