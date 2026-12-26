export default {
  id: "pairs-early-return",
  title: "Pair sum with an early return",
  difficulty: "medium",
  n: "n is the length of nums; take the worst case.",
  time: "n2",
  space: "1",
  summary: "The early return helps only when a pair exists. With no pair, all n(n − 1)/2 pairs are checked: O(n²). Two indexes: O(1) space.",
  code: {
    js: `function hasPairWithSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {         @@ [n] Each first value.
    for (let j = i + 1; j < nums.length; j++) {   @@ [n] Each second value after it.
      if (nums[i] + nums[j] === target) return true;  @@ Returns early only if a pair exists. ]]
    }
  }
  return false;                                   @@ No pair: n(n − 1)/2 checks, O(n²). Two indexes: O(1) space.
}`,
    python: `def has_pair_with_sum(nums, target):
    for i in range(len(nums)):                    @@ [n] Each first value.
        for j in range(i + 1, len(nums)):         @@ [n] Each second value after it.
            if nums[i] + nums[j] == target:
                return True                       @@ Returns early only if a pair exists. ]]
    return False                                  @@ No pair: n(n − 1)/2 checks, O(n²). Two indexes: O(1) space.`,
    c: `bool has_pair_with_sum(const int *nums, int n, int target) {
  for (int i = 0; i < n; i++) {                   @@ [n] Each first value.
    for (int j = i + 1; j < n; j++) {             @@ [n] Each second value after it.
      if (nums[i] + nums[j] == target) return true;  @@ Returns early only if a pair exists. ]]
    }
  }
  return false;                                   @@ No pair: n(n − 1)/2 checks, O(n²). Two indexes: O(1) space.
}`,
  },
  fn: "hasPairWithSum",
  tests: [{ args: [[3, 8, 1], 9], expected: true }, { args: [[3, 8, 1], 5], expected: false }, { args: [[], 0], expected: false }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100)), -1],
  sizes: [250, 500, 1000, 2000],
};
