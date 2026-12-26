export default {
  id: "indexof-filter",
  title: "Unique values with filter",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  summary: "No loop in sight, but filter calls the check n times and indexOf scans from the start each time. All values distinct: 1 + 2 + … + n = O(n²).",
  langSummary: { python: "One line, but the comprehension runs n times and index scans from the start each time. All values distinct: 1 + 2 + … + n = O(n²).", c: "The inner loop finds the first index of each value by scanning from the start. All values distinct: 1 + 2 + … + n = O(n²)." },
  code: {
    js: `function unique(nums) {
  return nums.filter(                         @@ [n] filter runs the check once per element. The result can hold n values: O(n) space.
    (x, i) => nums.indexOf(x) === i           @@ indexOf scans from the start: up to n steps per element. ]
  );
}`,
    python: `def unique(nums):
    return [x for i, x in enumerate(nums)     @@ [n] The comprehension runs once per element. The result can hold n values: O(n) space.
            if nums.index(x) == i]            @@ index scans from the start: up to n steps per element. ]`,
    c: `int *unique(const int *nums, int n, int *count) {
  int *out = malloc(n * sizeof *out);         @@ The result can hold n values: O(n) space.
  *count = 0;
  for (int i = 0; i < n; i++) {               @@ [n] Once per element.
    int first = 0;
    while (nums[first] != nums[i]) first++;   @@ Scans from the start for the first copy: up to n steps.
    if (first == i) out[(*count)++] = nums[i];  @@ ]
  }
  return out;                                 @@ 1 + 2 + … + n = O(n²).
}`,
  },
  fn: "unique",
  tests: [{ args: [[1, 2, 1, 3, 2]], expected: [1, 2, 3] }, { args: [[]], expected: [] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => i)],
  sizes: [250, 500, 1000, 2000, 4000],
};
