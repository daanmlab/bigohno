export default {
  id: "subarray-three-loops",
  title: "Best subarray, summed from scratch",
  difficulty: "medium",
  n: "n is the length of nums; nums is not empty.",
  time: "n3",
  space: "1",
  summary: "There are about n²/2 subarrays, and each is summed from scratch in up to n steps: O(n³). Only a few numbers are kept: O(1) space.",
  code: {
    js: `function maxSubarray(nums) {
  let best = -Infinity;                       @@ A few numbers: O(1) space.
  for (let i = 0; i < nums.length; i++) {     @@ [n] Each start.
    for (let j = i; j < nums.length; j++) {   @@ [n] Each end.
      let sum = 0;
      for (let k = i; k <= j; k++) {          @@ [n] Sums the subarray from scratch: up to n steps.
        sum += nums[k];                       @@ ]
      }
      best = Math.max(best, sum);             @@ ]]
    }
  }
  return best;                                @@ n × n × n = O(n³).
}`,
    python: `def max_subarray(nums):
    best = float("-inf")                      @@ A few numbers: O(1) space.
    for i in range(len(nums)):                @@ [n] Each start.
        for j in range(i, len(nums)):         @@ [n] Each end.
            total = 0
            for k in range(i, j + 1):         @@ [n] Sums the subarray from scratch: up to n steps.
                total += nums[k]              @@ ]
            best = max(best, total)           @@ ]]
    return best                               @@ n × n × n = O(n³).`,
    c: `long max_subarray(const int *nums, int n) {
  long best = LONG_MIN;                       @@ A few numbers: O(1) space.
  for (int i = 0; i < n; i++) {               @@ [n] Each start.
    for (int j = i; j < n; j++) {             @@ [n] Each end.
      long sum = 0;
      for (int k = i; k <= j; k++) {          @@ [n] Sums the subarray from scratch: up to n steps.
        sum += nums[k];                       @@ ]
      }
      if (sum > best) best = sum;             @@ ]]
    }
  }
  return best;                                @@ n × n × n = O(n³).
}`,
  },
  fn: "maxSubarray",
  tests: [{ args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 }, { args: [[-3]], expected: -3 }, { args: [[1, 2, 3]], expected: 6 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(21) - 10)],
  sizes: [25, 50, 75, 100, 150],
};
