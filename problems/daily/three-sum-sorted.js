export default {
  id: "three-sum-sorted",
  title: "Zero-sum triple after a sort",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  summary: "The sort costs O(n log n), but the n two-pointer walks of up to n steps cost O(n²), and the larger term wins. The sorted copy holds n values: O(n) space.",
  code: {
    js: `function hasZeroTriple(nums) {
  const s = nums.slice().sort((a, b) => a - b);  @@ A sorted copy: O(n) space, O(n log n) time.
  for (let i = 0; i < s.length - 2; i++) {    @@ [n] Each first value.
    let lo = i + 1;
    let hi = s.length - 1;
    while (lo < hi) {                         @@ [n] Two pointers over the rest: up to n passes.
      const sum = s[i] + s[lo] + s[hi];
      if (sum === 0) return true;
      if (sum < 0) lo++;
      else hi--;                              @@ ]]
    }
  }
  return false;                               @@ n × n = O(n²). The sort's n log n is smaller.
}`,
    python: `def has_zero_triple(nums):
    s = sorted(nums)                          @@ A sorted copy: O(n) space, O(n log n) time.
    for i in range(len(s) - 2):               @@ [n] Each first value.
        lo, hi = i + 1, len(s) - 1
        while lo < hi:                        @@ [n] Two pointers over the rest: up to n passes.
            total = s[i] + s[lo] + s[hi]
            if total == 0:
                return True
            if total < 0:
                lo += 1
            else:
                hi -= 1                       @@ ]]
    return False                              @@ n × n = O(n²). The sort's n log n is smaller.`,
    c: `static int cmp(const void *a, const void *b) {
  int x = *(const int *)a, y = *(const int *)b;
  return (x > y) - (x < y);
}

bool has_zero_triple(const int *nums, int n) {
  int *s = malloc(n * sizeof *s);             @@ A sorted copy: O(n) space, O(n log n) time.
  memcpy(s, nums, n * sizeof *s);
  qsort(s, n, sizeof *s, cmp);
  bool found = false;
  for (int i = 0; i < n - 2 && !found; i++) { @@ [n] Each first value.
    int lo = i + 1, hi = n - 1;
    while (lo < hi && !found) {               @@ [n] Two pointers over the rest: up to n passes.
      int sum = s[i] + s[lo] + s[hi];
      if (sum == 0) found = true;
      else if (sum < 0) lo++;
      else hi--;                              @@ ]]
    }
  }
  free(s);
  return found;                               @@ n × n = O(n²). The sort's n log n is smaller.
}`,
  },
  fn: "hasZeroTriple",
  tests: [{ args: [[-1, 0, 1, 2]], expected: true }, { args: [[1, 2, 3]], expected: false }, { args: [[]], expected: false }, { args: [[-4, 1, 5, 2]], expected: false }],
  gen: (n, rand) => [Array.from({ length: n }, () => 1 + rand(1000))],
  sizes: [250, 500, 1000, 2000],
};
