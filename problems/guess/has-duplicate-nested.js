export default {
  id: "has-duplicate-nested",
  title: "Duplicate check, the slow way",
  difficulty: "easy",
  n: "n is the length of nums.",
  time: "n2",
  space: "1",
  summary: "The inner loop runs up to n times for each of n outer passes: n × n. Only two index variables are kept.",
  code: {
    js: `function hasDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {      @@ [n] Outer loop: n passes.
    for (let j = 0; j < nums.length; j++) {    @@ [n] Inner loop: n passes for every outer pass.
      if (i !== j && nums[i] === nums[j]) {    @@ Constant work, but it runs n × n times.
        return true;                           @@ An early exit does not help the worst case (no duplicates). ]]
      }
    }
  }
  return false;                                @@ Worst case reaches here after n² comparisons.
}`,
    python: `def has_duplicate(nums):
    for i in range(len(nums)):                 @@ [n] Outer loop: n passes.
        for j in range(len(nums)):             @@ [n] Inner loop: n passes for every outer pass.
            if i != j and nums[i] == nums[j]:  @@ Constant work, but it runs n × n times.
                return True                    @@ An early exit does not help the worst case (no duplicates). ]]
    return False                               @@ Worst case reaches here after n² comparisons.`,
    c: `bool hasDuplicate(const int *nums, int n) {
  for (int i = 0; i < n; i++) {                @@ [n] Outer loop: n passes.
    for (int j = 0; j < n; j++) {              @@ [n] Inner loop: n passes for every outer pass.
      if (i != j && nums[i] == nums[j]) {      @@ Constant work, but it runs n × n times.
        return true;                           @@ An early exit does not help the worst case (no duplicates). ]]
      }
    }
  }
  return false;                                @@ Worst case reaches here after n² comparisons.
}`,
  },
};
