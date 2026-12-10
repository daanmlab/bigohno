export default {
  id: "binary-search",
  title: "Binary search",
  difficulty: "easy",
  n: "n is the length of the sorted array.",
  time: "logn",
  space: "1",
  summary: "Each pass throws away half of the remaining range. Halving n until 1 takes log₂ n steps.",
  code: {
    js: `function search(sorted, target) {
  let lo = 0;                             @@ Two indexes: O(1) space.
  let hi = sorted.length - 1;
  while (lo <= hi) {                      @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
    const mid = (lo + hi) >> 1;           @@ Middle of the current range.
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;   @@ Drop the left half.
    else hi = mid - 1;                    @@ Drop the right half. ]
  }
  return -1;
}`,
    python: `def search(sorted_items, target):
    lo, hi = 0, len(sorted_items) - 1     @@ Two indexes: O(1) space.
    while lo <= hi:                       @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
        mid = (lo + hi) // 2              @@ Middle of the current range.
        if sorted_items[mid] == target:
            return mid
        if sorted_items[mid] < target:
            lo = mid + 1                  @@ Drop the left half.
        else:
            hi = mid - 1                  @@ Drop the right half. ]
    return -1`,
    c: `int search(const int *sorted, int n, int target) {
  int lo = 0;                             @@ Two indexes: O(1) space.
  int hi = n - 1;
  while (lo <= hi) {                      @@ [log n] The range halves each pass: n, n/2, n/4 … 1.
    int mid = lo + (hi - lo) / 2;         @@ Middle of the current range.
    if (sorted[mid] == target) return mid;
    if (sorted[mid] < target) lo = mid + 1;   @@ Drop the left half.
    else hi = mid - 1;                    @@ Drop the right half. ]
  }
  return -1;
}`,
  },
};
