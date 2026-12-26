export default {
  id: "binary-insert-splice",
  title: "Binary search, then splice",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  // The engine does not count the values that splice inserts, so only time is measured.
  measure: "time",
  summary: "The binary search finds each spot in O(log n), but splice then shifts every element after it, up to n moves. n × n = O(n²); the fast search does not help.",
  langSummary: { python: "The binary search finds each spot in O(log n), but insert then shifts every element after it, up to n moves. n × n = O(n²); the fast search does not help.", c: "The binary search finds each spot in O(log n), but memmove then shifts every element after it, up to n moves. n × n = O(n²); the fast search does not help." },
  code: {
    js: `function sortedCopy(nums) {
  const out = [];                             @@ n values: O(n) space.
  for (const x of nums) {                     @@ [n] One insert per value.
    let lo = 0;
    let hi = out.length;
    while (lo < hi) {                         @@ [log n] Binary search finds the spot: O(log n).
      const mid = (lo + hi) >> 1;
      if (out[mid] < x) lo = mid + 1;
      else hi = mid;                          @@ ]
    }
    out.splice(lo, 0, x);                     @@ But splice shifts everything after the spot: up to n moves. ]
  }
  return out;                                 @@ n × (log n + n) = O(n²).
}`,
    python: `def sorted_copy(nums):
    out = []                                  @@ n values: O(n) space.
    for x in nums:                            @@ [n] One insert per value.
        lo, hi = 0, len(out)
        while lo < hi:                        @@ [log n] Binary search finds the spot: O(log n).
            mid = (lo + hi) // 2
            if out[mid] < x:
                lo = mid + 1
            else:
                hi = mid                      @@ ]
        out.insert(lo, x)                     @@ But insert shifts everything after the spot: up to n moves. ]
    return out                                @@ n × (log n + n) = O(n²).`,
    c: `int *sorted_copy(const int *nums, int n) {
  int *out = malloc(n * sizeof *out);         @@ n values: O(n) space.
  for (int k = 0; k < n; k++) {               @@ [n] One insert per value.
    int lo = 0, hi = k;
    while (lo < hi) {                         @@ [log n] Binary search finds the spot: O(log n).
      int mid = lo + (hi - lo) / 2;
      if (out[mid] < nums[k]) lo = mid + 1;
      else hi = mid;                          @@ ]
    }
    memmove(out + lo + 1, out + lo, (k - lo) * sizeof *out);  @@ But memmove shifts everything after the spot: up to n moves.
    out[lo] = nums[k];                        @@ ]
  }
  return out;                                 @@ n × (log n + n) = O(n²).
}`,
  },
  fn: "sortedCopy",
  tests: [{ args: [[3, 1, 2]], expected: [1, 2, 3] }, { args: [[]], expected: [] }, { args: [[5, 1, 4, 1]], expected: [1, 1, 4, 5] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => n - i)],
  sizes: [500, 1000, 2000, 4000],
};
