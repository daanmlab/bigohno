export default {
  id: "subarray-running-sum",
  title: "Best subarray with a running sum",
  difficulty: "medium",
  n: "n is the length of nums; nums is not empty.",
  time: "n2",
  space: "1",
  summary: "The running sum drops the third loop: each new end adds one number to the sum before it. Still every start and end pair is visited: O(n²). O(1) space.",
  code: {
    js: `function maxSubarray(nums) {
  let best = -Infinity;                       @@ A few numbers: O(1) space.
  for (let i = 0; i < nums.length; i++) {     @@ [n] Each start.
    let sum = 0;
    for (let j = i; j < nums.length; j++) {   @@ [n] Each end.
      sum += nums[j];                         @@ Extends the previous sum by one number: O(1), no third loop.
      best = Math.max(best, sum);             @@ ]]
    }
  }
  return best;                                @@ n(n + 1)/2 sums = O(n²).
}`,
    python: `def max_subarray(nums):
    best = float("-inf")                      @@ A few numbers: O(1) space.
    for i in range(len(nums)):                @@ [n] Each start.
        total = 0
        for j in range(i, len(nums)):         @@ [n] Each end.
            total += nums[j]                  @@ Extends the previous sum by one number: O(1), no third loop.
            best = max(best, total)           @@ ]]
    return best                               @@ n(n + 1)/2 sums = O(n²).`,
    c: `long max_subarray(const int *nums, int n) {
  long best = LONG_MIN;                       @@ A few numbers: O(1) space.
  for (int i = 0; i < n; i++) {               @@ [n] Each start.
    long sum = 0;
    for (int j = i; j < n; j++) {             @@ [n] Each end.
      sum += nums[j];                         @@ Extends the previous sum by one number: O(1), no third loop.
      if (sum > best) best = sum;             @@ ]]
    }
  }
  return best;                                @@ n(n + 1)/2 sums = O(n²).
}`,
  },
  fn: "maxSubarray",
  tests: [{ args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 }, { args: [[-3]], expected: -3 }, { args: [[1, 2, 3]], expected: 6 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(21) - 10)],
  sizes: [250, 500, 1000, 2000],
};
