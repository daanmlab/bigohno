export default {
  id: "subset-sum-count",
  title: "Count subsets that hit a sum",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "2n",
  space: "n",
  summary: "Each call branches twice, take nums[i] or skip it, for n levels: 2ⁿ calls. Only one path is on the stack at a time, n deep: O(n) space.",
  code: {
    js: `function countSubsets(nums, target) {
  function go(i, sum) {                       @@ One path at a time, n calls deep: O(n) stack space.
    if (i === nums.length) return sum === target ? 1 : 0;
    return go(i + 1, sum + nums[i])           @@ Take nums[i]…
         + go(i + 1, sum);                    @@ …or skip it. Two calls per level, n levels: 2ⁿ calls.
  }
  return go(0, 0);
}`,
    python: `def count_subsets(nums, target):
    def go(i, total):                         @@ One path at a time, n calls deep: O(n) stack space.
        if i == len(nums):
            return 1 if total == target else 0
        return (go(i + 1, total + nums[i])    @@ Take nums[i]…
                + go(i + 1, total))           @@ …or skip it. Two calls per level, n levels: 2ⁿ calls.
    return go(0, 0)`,
    c: `static int go(const int *nums, int n, int i, int sum, int target) {  @@ One path at a time, n calls deep: O(n) stack space.
  if (i == n) return sum == target;
  return go(nums, n, i + 1, sum + nums[i], target)  @@ Take nums[i]…
       + go(nums, n, i + 1, sum, target);     @@ …or skip it. Two calls per level, n levels: 2ⁿ calls.
}

int count_subsets(const int *nums, int n, int target) {
  return go(nums, n, 0, 0, target);
}`,
  },
  fn: "countSubsets",
  tests: [{ args: [[1, 2, 3], 3], expected: 2 }, { args: [[1, 1, 1], 2], expected: 3 }, { args: [[], 0], expected: 1 }],
  gen: (n) => [Array.from({ length: n }, () => 1), n >> 1],
  sizes: [10, 12, 14, 16, 18],
};
