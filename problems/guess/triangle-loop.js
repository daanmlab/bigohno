export default {
  id: "triangle-loop",
  title: "Pairs, each once",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n2",
  space: "1",
  summary: "The inner loop shrinks, but the total is n−1 + n−2 + … + 1 = n(n−1)/2. Half of n² is still O(n²).",
  code: {
    js: `function countPairsWithSum(nums, target) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {       @@ [n] Outer loop: n passes.
    for (let j = i + 1; j < nums.length; j++) { @@ [n − i] Inner loop starts after i, so it shrinks each time.
      if (nums[i] + nums[j] === target) count++; @@ Runs n(n−1)/2 times in total. ]]
    }
  }
  return count;                                 @@ Constants and halves drop out: O(n²) time, O(1) space.
}`,
    python: `def count_pairs_with_sum(nums, target):
    count = 0
    for i in range(len(nums)):                  @@ [n] Outer loop: n passes.
        for j in range(i + 1, len(nums)):       @@ [n − i] Inner loop starts after i, so it shrinks each time.
            if nums[i] + nums[j] == target:     @@ Runs n(n−1)/2 times in total.
                count += 1                      @@ ]]
    return count                                @@ Constants and halves drop out: O(n²) time, O(1) space.`,
    c: `int countPairsWithSum(const int *nums, int n, int target) {
  int count = 0;
  for (int i = 0; i < n; i++) {                 @@ [n] Outer loop: n passes.
    for (int j = i + 1; j < n; j++) {           @@ [n − i] Inner loop starts after i, so it shrinks each time.
      if (nums[i] + nums[j] == target) count++; @@ Runs n(n−1)/2 times in total. ]]
    }
  }
  return count;                                 @@ Constants and halves drop out: O(n²) time, O(1) space.
}`,
  },
};
