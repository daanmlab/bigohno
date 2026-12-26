export default {
  id: "pair-sum-sorted",
  title: "Pair sum from both ends",
  difficulty: "medium",
  n: "n is the length of the sorted array.",
  time: "n",
  space: "1",
  summary: "Every pass moves one of the two indexes inward, and they meet after at most n − 1 passes. Two indexes: O(1) space.",
  code: {
    js: `function hasPairSum(sorted, target) {
  let lo = 0;                         @@ Two indexes: O(1) space.
  let hi = sorted.length - 1;
  while (lo < hi) {                   @@ [n] Each pass moves lo up or hi down: at most n − 1 passes in total.
    const sum = sorted[lo] + sorted[hi];
    if (sum === target) return true;
    if (sum < target) lo++;           @@ Too small: drop the smallest value.
    else hi--;                        @@ Too big: drop the largest value. ]
  }
  return false;
}`,
    python: `def has_pair_sum(sorted_items, target):
    lo, hi = 0, len(sorted_items) - 1 @@ Two indexes: O(1) space.
    while lo < hi:                    @@ [n] Each pass moves lo up or hi down: at most n − 1 passes in total.
        s = sorted_items[lo] + sorted_items[hi]
        if s == target:
            return True
        if s < target:
            lo += 1                   @@ Too small: drop the smallest value.
        else:
            hi -= 1                   @@ Too big: drop the largest value. ]
    return False`,
    c: `bool has_pair_sum(const int *sorted, int n, int target) {
  int lo = 0;                         @@ Two indexes: O(1) space.
  int hi = n - 1;
  while (lo < hi) {                   @@ [n] Each pass moves lo up or hi down: at most n − 1 passes in total.
    int sum = sorted[lo] + sorted[hi];
    if (sum == target) return true;
    if (sum < target) lo++;           @@ Too small: drop the smallest value.
    else hi--;                        @@ Too big: drop the largest value. ]
  }
  return false;
}`,
  },
  fn: "hasPairSum",
  tests: [{ args: [[1, 2, 4, 7], 9], expected: true }, { args: [[1, 2, 4, 7], 10], expected: false }, { args: [[], 0], expected: false }],
  gen: (n) => [Array.from({ length: n }, (_, i) => i * 2), -1],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
