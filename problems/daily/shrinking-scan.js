export default {
  id: "shrinking-scan",
  title: "Recursion that shrinks by one",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  summary: "Each call scans len values, then recurses on len − 1: n + (n − 1) + … + 1 = O(n²). The n calls wait on the stack: O(n) space.",
  code: {
    js: `function sumOfPrefixSums(nums) {
  function go(len) {                          @@ n calls deep: O(n) stack space.
    if (len === 0) return 0;
    let s = 0;
    for (let i = 0; i < len; i++) s += nums[i];  @@ [len] Scans the first len values: n, n − 1, n − 2 … ]
    return s + go(len - 1);                   @@ One call on len − 1: n + (n − 1) + … + 1 = O(n²).
  }
  return go(nums.length);
}`,
    python: `def sum_of_prefix_sums(nums):
    def go(length):                           @@ n calls deep: O(n) stack space.
        if length == 0:
            return 0
        s = 0
        for i in range(length):               @@ [len] Scans the first len values: n, n − 1, n − 2 …
            s += nums[i]                      @@ ]
        return s + go(length - 1)             @@ One call on len − 1: n + (n − 1) + … + 1 = O(n²).
    return go(len(nums))`,
    c: `long sum_of_prefix_sums(const int *nums, int len) {  @@ n calls deep: O(n) stack space.
  if (len == 0) return 0;
  long s = 0;
  for (int i = 0; i < len; i++) s += nums[i]; @@ [len] Scans the first len values: n, n − 1, n − 2 … ]
  return s + sum_of_prefix_sums(nums, len - 1);  @@ One call on len − 1: n + (n − 1) + … + 1 = O(n²).
}`,
  },
  fn: "sumOfPrefixSums",
  tests: [{ args: [[1, 2, 3]], expected: 10 }, { args: [[]], expected: 0 }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(10))],
  sizes: [250, 500, 1000, 2000],
};
