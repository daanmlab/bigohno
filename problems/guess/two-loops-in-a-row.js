export default {
  id: "two-loops-in-a-row",
  title: "Two loops in a row",
  difficulty: "easy",
  n: "n is the length of nums.",
  time: "n",
  space: "1",
  summary: "Loops one after the other add: n + n = 2n, which is O(n). Only nested loops multiply.",
  code: {
    js: `function minAndMax(nums) {
  let min = Infinity;                 @@ Two numbers: O(1) space.
  let max = -Infinity;
  for (const x of nums) {             @@ [n] First loop: n passes.
    if (x < min) min = x;             @@ ]
  }
  for (const x of nums) {             @@ [n] Second loop: another n passes, not n × n.
    if (x > max) max = x;             @@ ]
  }
  return [min, max];                  @@ Total n + n = 2n. Drop the constant: O(n).
}`,
    python: `def min_and_max(nums):
    lo = float("inf")                 @@ Two numbers: O(1) space.
    hi = float("-inf")
    for x in nums:                    @@ [n] First loop: n passes.
        lo = min(lo, x)               @@ ]
    for x in nums:                    @@ [n] Second loop: another n passes, not n × n.
        hi = max(hi, x)               @@ ]
    return lo, hi                     @@ Total n + n = 2n. Drop the constant: O(n).`,
    c: `void minAndMax(const int *nums, int n, int *min, int *max) {
  *min = INT_MAX;                        @@ Two numbers, written through pointers: O(1) space.
  *max = INT_MIN;
  for (int i = 0; i < n; i++) {          @@ [n] First loop: n passes.
    if (nums[i] < *min) *min = nums[i];  @@ ]
  }
  for (int i = 0; i < n; i++) {          @@ [n] Second loop: another n passes, not n × n.
    if (nums[i] > *max) *max = nums[i];  @@ ]
  }
}                                        @@ Total n + n = 2n. Drop the constant: O(n).`,
  },
};
