export default {
  id: "distinct-window",
  title: "Longest window of distinct values",
  difficulty: "hard",
  n: "n is the length of nums; values are between 0 and n − 1.",
  time: "n",
  space: "n",
  summary: "The inner loop looks nested, but lo only moves right. Over the whole run lo moves at most n times, so the total is O(n). The window can hold n values: O(n) space.",
  code: {
    js: `function longestDistinct(nums) {
  const inWindow = new Set();                @@ The current window: up to n values, O(n) space.
  let best = 0;
  let lo = 0;
  for (let hi = 0; hi < nums.length; hi++) { @@ [n] hi moves right n times.
    while (inWindow.has(nums[hi])) {         @@ Looks nested, but lo only moves right: n steps in total over the whole run.
      inWindow.delete(nums[lo]);
      lo++;
    }
    inWindow.add(nums[hi]);
    best = Math.max(best, hi - lo + 1);      @@ ]
  }
  return best;
}`,
    python: `def longest_distinct(nums):
    in_window = set()                        @@ The current window: up to n values, O(n) space.
    best = 0
    lo = 0
    for hi in range(len(nums)):              @@ [n] hi moves right n times.
        while nums[hi] in in_window:         @@ Looks nested, but lo only moves right: n steps in total over the whole run.
            in_window.remove(nums[lo])
            lo += 1
        in_window.add(nums[hi])
        best = max(best, hi - lo + 1)        @@ ]
    return best`,
    c: `int longest_distinct(const int *nums, int n) {
  bool *in_window = calloc(n, sizeof *in_window);  @@ One flag per possible value: O(n) space.
  int best = 0;
  int lo = 0;
  for (int hi = 0; hi < n; hi++) {           @@ [n] hi moves right n times.
    while (in_window[nums[hi]]) {            @@ Looks nested, but lo only moves right: n steps in total over the whole run.
      in_window[nums[lo]] = false;
      lo++;
    }
    in_window[nums[hi]] = true;
    if (hi - lo + 1 > best) best = hi - lo + 1;  @@ ]
  }
  free(in_window);
  return best;
}`,
  },
  fn: "longestDistinct",
  tests: [{ args: [[0, 1, 2, 0, 1, 2, 1, 1]], expected: 3 }, { args: [[1, 1, 1]], expected: 1 }, { args: [[]], expected: 0 }, { args: [[0, 3, 3, 1, 4, 2]], expected: 4 }],
  // Two copies of 0 … n/2 − 1: the window fills, then slides.
  gen: (n) => [Array.from({ length: n }, (_, i) => i % (n >> 1))],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
