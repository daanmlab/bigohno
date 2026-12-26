export default {
  id: "two-sum-map",
  title: "Two sum with a map",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n",
  space: "n",
  summary: "One pass, and each map lookup is O(1) on average: O(n) time. The map can hold all n values: O(n) space.",
  langSummary: { python: "One pass, and each dict lookup is O(1) on average: O(n) time. The dict can hold all n values: O(n) space.", c: "One pass, and each lookup in the index table is O(1): O(n) time. The table has a slot per possible value: O(n) space." },
  code: {
    js: `function twoSum(nums, target) {
  const seen = new Map();                     @@ Up to n entries: O(n) space.
  for (let i = 0; i < nums.length; i++) {     @@ [n] One pass.
    const j = seen.get(target - nums[i]);     @@ A map lookup is O(1) on average.
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);                     @@ ]
  }
  return [];                                  @@ n × O(1) = O(n).
}`,
    python: `def two_sum(nums, target):
    seen = {}                                 @@ Up to n entries: O(n) space.
    for i, x in enumerate(nums):              @@ [n] One pass.
        if target - x in seen:                @@ A dict lookup is O(1) on average.
            return [seen[target - x], i]
        seen[x] = i                           @@ ]
    return []                                 @@ n × O(1) = O(n).`,
    c: `/* Values are between 0 and n − 1, so a table can stand in for the map. */
bool two_sum(const int *nums, int n, int target, int out[2]) {
  int *seen = malloc(n * sizeof *seen);       @@ One slot per possible value: O(n) space.
  for (int v = 0; v < n; v++) seen[v] = -1;
  bool found = false;
  for (int i = 0; i < n && !found; i++) {     @@ [n] One pass.
    int want = target - nums[i];
    if (want >= 0 && want < n && seen[want] >= 0) {  @@ A table lookup is O(1).
      out[0] = seen[want];
      out[1] = i;
      found = true;
    }
    seen[nums[i]] = i;                        @@ ]
  }
  free(seen);
  return found;                               @@ n × O(1) = O(n).
}`,
  },
  fn: "twoSum",
  tests: [{ args: [[2, 7, 11, 15], 9], expected: [0, 1] }, { args: [[3, 2, 4], 6], expected: [1, 2] }, { args: [[1, 2], 7], expected: [] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => i), -1],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
