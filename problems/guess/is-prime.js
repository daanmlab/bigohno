export default {
  id: "is-prime",
  title: "Prime test",
  difficulty: "medium",
  n: "n is the number being tested.",
  time: "sqrtn",
  space: "1",
  summary: "The loop stops when d × d passes n, so d only reaches √n.",
  code: {
    js: `function isPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) {         @@ [√n] Stops once d² > n: about √n passes.
    if (n % d === 0) return false;           @@ Constant work per pass. ]
  }
  return true;                               @@ One counter: O(1) space.
}`,
    python: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:                        @@ [√n] Stops once d² > n: about √n passes.
        if n % d == 0:                       @@ Constant work per pass.
            return False
        d += 1                               @@ ]
    return True                              @@ One counter: O(1) space.`,
    c: `bool isPrime(long n) {
  if (n < 2) return false;
  for (long d = 2; d * d <= n; d++) {        @@ [√n] Stops once d² > n: about √n passes.
    if (n % d == 0) return false;            @@ Constant work per pass. ]
  }
  return true;                               @@ One counter: O(1) space.
}`,
  },
};
