export default {
  id: "slice-recursion",
  title: "Recursive sum with slices",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n2",
  summary: "There are n calls, but each one copies the rest of the array: n−1 + n−2 + … = O(n²). Every frame keeps its copy alive until it returns, so the copies on the stack add up to O(n²) too.",
  langSummary: { c: "There are n calls, but each one copies the rest of the array: n−1 + n−2 + … = O(n²). Every frame frees its copy only after the deeper calls return, so the copies alive at the deepest point add up to O(n²) too." },
  code: {
    js: `function sum(nums) {
  if (nums.length === 0) return 0;           @@ Base case after n calls.
  return nums[0] + sum(nums.slice(1));       @@ slice(1) copies n−1 elements, then n−2 … Sum of copies: n²/2.
}                                            @@ All n frames are alive at once, each holding its copy: O(n²) space.`,
    python: `def total(nums):
    if not nums:                             @@ Base case after n calls.
        return 0
    return nums[0] + total(nums[1:])         @@ nums[1:] copies n−1 elements, then n−2 … Sum of copies: n²/2.
                                             @@ All n frames are alive at once, each holding its copy: O(n²) space.`,
    c: `long sum(const int *nums, int n) {
  if (n == 0) return 0;                      @@ Base case after n calls.
  int *rest = malloc((n - 1) * sizeof *rest);
  memcpy(rest, nums + 1, (n - 1) * sizeof *rest);  @@ Copies n−1 elements, then n−2 … Sum of copies: n²/2.
  long total = nums[0] + sum(rest, n - 1);   @@ Every frame holds its copy while the deeper calls run.
  free(rest);                                @@ Freed only on the way back: at the deepest point all n copies are alive, O(n²) space.
  return total;
}`,
  },
};
