export default {
  id: "count-recursive",
  title: "Count by recursion",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n",
  space: "n",
  summary: "One call per element: O(n) time. No call returns until the last one does, so n calls sit on the stack: O(n) space, though nothing is stored.",
  code: {
    js: `function countAbove(nums, limit) {
  function go(i) {                            @@ Each call waits for the next: n calls on the stack, O(n) space.
    if (i === nums.length) return 0;
    return (nums[i] > limit ? 1 : 0) + go(i + 1);  @@ One call per element: O(n) time.
  }
  return go(0);
}`,
    python: `def count_above(nums, limit):
    def go(i):                                @@ Each call waits for the next: n calls on the stack, O(n) space.
        if i == len(nums):
            return 0
        return (1 if nums[i] > limit else 0) + go(i + 1)  @@ One call per element: O(n) time.
    return go(0)`,
    c: `static int go(const int *nums, int n, int limit, int i) {  @@ Each call waits for the next: n calls on the stack, O(n) space.
  if (i == n) return 0;
  return (nums[i] > limit) + go(nums, n, limit, i + 1);  @@ One call per element: O(n) time.
}

int count_above(const int *nums, int n, int limit) {
  return go(nums, n, limit, 0);
}`,
  },
  fn: "countAbove",
  tests: [{ args: [[1, 6, 3, 8], 5], expected: 2 }, { args: [[], 0], expected: 0 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100)), 50],
  sizes: [250, 500, 1000, 2000],
};
