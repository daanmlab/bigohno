export default {
  id: "split-max",
  title: "Maximum by splitting in half",
  difficulty: "hard",
  n: "n is the length of nums; nums is not empty.",
  time: "n",
  space: "logn",
  summary: "Halving suggests log n, but both halves are searched: 1 + 2 + 4 + … + n ≈ 2n calls, O(n). Only one path down is on the stack at a time, log₂ n deep: O(log n) space.",
  code: {
    js: `function maxOf(nums) {
  function go(lo, hi) {                       @@ One path down at a time: log₂ n calls deep, O(log n) space.
    if (lo === hi) return nums[lo];
    const mid = (lo + hi) >> 1;
    return Math.max(go(lo, mid), go(mid + 1, hi));  @@ Two calls on halves: 1 + 2 + 4 + … + n ≈ 2n calls, O(n) time.
  }
  return go(0, nums.length - 1);
}`,
    python: `def max_of(nums):
    def go(lo, hi):                           @@ One path down at a time: log₂ n calls deep, O(log n) space.
        if lo == hi:
            return nums[lo]
        mid = (lo + hi) // 2
        return max(go(lo, mid), go(mid + 1, hi))  @@ Two calls on halves: 1 + 2 + 4 + … + n ≈ 2n calls, O(n) time.
    return go(0, len(nums) - 1)`,
    c: `static int go(const int *nums, int lo, int hi) {  @@ One path down at a time: log₂ n calls deep, O(log n) space.
  if (lo == hi) return nums[lo];
  int mid = lo + (hi - lo) / 2;
  int a = go(nums, lo, mid), b = go(nums, mid + 1, hi);  @@ Two calls on halves: 1 + 2 + 4 + … + n ≈ 2n calls, O(n) time.
  return a > b ? a : b;
}

int max_of(const int *nums, int n) {
  return go(nums, 0, n - 1);
}`,
  },
  fn: "maxOf",
  tests: [{ args: [[3, 9, 2]], expected: 9 }, { args: [[5]], expected: 5 }, { args: [[-4, -2, -7, -1]], expected: -1 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(1000))],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
