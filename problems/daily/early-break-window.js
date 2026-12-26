export default {
  id: "early-break-window",
  title: "Inner loop with an early break",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n",
  space: "1",
  summary: "The inner loop could run to n, but the break stops it after 3 passes. n × 3 is O(n).",
  code: {
    js: `function windowSums(nums) {
  let total = 0;                              @@ One running total: O(1) space.
  for (let i = 0; i < nums.length; i++) {     @@ [n] n passes.
    for (let j = i; j < nums.length; j++) {   @@ [3] Looks like a second n, but the break stops it after 3 passes.
      if (j - i >= 3) break;
      total += nums[j];                       @@ ]]
    }
  }
  return total;                               @@ n × 3 = O(n).
}`,
    python: `def window_sums(nums):
    total = 0                                 @@ One running total: O(1) space.
    for i in range(len(nums)):                @@ [n] n passes.
        for j in range(i, len(nums)):         @@ [3] Looks like a second n, but the break stops it after 3 passes.
            if j - i >= 3:
                break
            total += nums[j]                  @@ ]]
    return total                              @@ n × 3 = O(n).`,
    c: `long window_sums(const int *nums, int n) {
  long total = 0;                             @@ One running total: O(1) space.
  for (int i = 0; i < n; i++) {               @@ [n] n passes.
    for (int j = i; j < n; j++) {             @@ [3] Looks like a second n, but the break stops it after 3 passes.
      if (j - i >= 3) break;
      total += nums[j];                       @@ ]]
    }
  }
  return total;                               @@ n × 3 = O(n).
}`,
  },
  fn: "windowSums",
  tests: [{ args: [[1, 2, 3, 4]], expected: 26 }, { args: [[5]], expected: 5 }, { args: [[]], expected: 0 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100))],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
