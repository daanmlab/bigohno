export default {
  id: "kadane",
  title: "Best subarray in one pass",
  difficulty: "medium",
  n: "n is the length of nums; nums is not empty.",
  time: "n",
  space: "1",
  summary: "Every subarray is covered without listing them: at each index the best run either grows or starts over. One pass: O(n). Two numbers: O(1) space.",
  code: {
    js: `function maxSubarray(nums) {
  let best = nums[0];                         @@ Two numbers: O(1) space.
  let cur = nums[0];
  for (let i = 1; i < nums.length; i++) {     @@ [n] One pass.
    cur = Math.max(nums[i], cur + nums[i]);   @@ Grow the run, or start over here.
    best = Math.max(best, cur);               @@ ]
  }
  return best;                                @@ O(n), with no inner loop.
}`,
    python: `def max_subarray(nums):
    best = cur = nums[0]                      @@ Two numbers: O(1) space.
    for x in nums[1:]:                        @@ [n] One pass.
        cur = max(x, cur + x)                 @@ Grow the run, or start over here.
        best = max(best, cur)                 @@ ]
    return best                               @@ O(n), with no inner loop.`,
    c: `long max_subarray(const int *nums, int n) {
  long best = nums[0];                        @@ Two numbers: O(1) space.
  long cur = nums[0];
  for (int i = 1; i < n; i++) {               @@ [n] One pass.
    cur = cur + nums[i] > nums[i] ? cur + nums[i] : nums[i];  @@ Grow the run, or start over here.
    if (cur > best) best = cur;               @@ ]
  }
  return best;                                @@ O(n), with no inner loop.
}`,
  },
  fn: "maxSubarray",
  tests: [{ args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 }, { args: [[-3]], expected: -3 }, { args: [[1, 2, 3]], expected: 6 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(21) - 10)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
