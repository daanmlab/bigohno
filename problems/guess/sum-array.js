export default {
  id: "sum-array",
  title: "Sum of an array",
  difficulty: "easy",
  n: "n is the length of nums.",
  time: "n",
  space: "1",
  summary: "One loop touches each element once. The only extra memory is one number.",
  code: {
    js: `function sum(nums) {
  let total = 0;                  @@ One number, whatever the input size: O(1) space.
  for (const x of nums) {         @@ [n] Runs once for each of the n elements.
    total += x;                   @@ Constant work per pass. ]
  }
  return total;
}`,
    python: `def total(nums):
    acc = 0                       @@ One number, whatever the input size: O(1) space.
    for x in nums:                @@ [n] Runs once for each of the n elements.
        acc += x                  @@ Constant work per pass. ]
    return acc`,
    c: `long sum(const int *nums, int n) {
  long total = 0;                 @@ One number, whatever the input size: O(1) space.
  for (int i = 0; i < n; i++) {   @@ [n] Runs once for each of the n elements.
    total += nums[i];             @@ Constant work per pass. ]
  }
  return total;
}`,
  },
};
