export default {
  id: "search-recursive",
  title: "Binary search by recursion",
  difficulty: "medium",
  n: "n is the length of the sorted array.",
  time: "logn",
  space: "logn",
  summary: "Each call halves the range: log₂ n calls. The loop version needs O(1) space, but here every call waits on the stack: O(log n) space.",
  code: {
    js: `function search(sorted, target) {
  function go(lo, hi) {                       @@ Each call waits for the next: log₂ n calls deep, O(log n) space.
    if (lo > hi) return -1;
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    return sorted[mid] < target ? go(mid + 1, hi) : go(lo, mid - 1);  @@ One call on half the range: log₂ n calls.
  }
  return go(0, sorted.length - 1);
}`,
    python: `def search(sorted_items, target):
    def go(lo, hi):                           @@ Each call waits for the next: log₂ n calls deep, O(log n) space.
        if lo > hi:
            return -1
        mid = (lo + hi) // 2
        if sorted_items[mid] == target:
            return mid
        if sorted_items[mid] < target:        @@ One call on half the range: log₂ n calls.
            return go(mid + 1, hi)
        return go(lo, mid - 1)
    return go(0, len(sorted_items) - 1)`,
    c: `static int go(const int *sorted, int lo, int hi, int target) {  @@ Each call waits for the next: log₂ n calls deep, O(log n) space.
  if (lo > hi) return -1;
  int mid = lo + (hi - lo) / 2;
  if (sorted[mid] == target) return mid;
  return sorted[mid] < target ? go(sorted, mid + 1, hi, target) : go(sorted, lo, mid - 1, target);  @@ One call on half the range: log₂ n calls.
}

int search(const int *sorted, int n, int target) {
  return go(sorted, 0, n - 1, target);
}`,
  },
  fn: "search",
  tests: [{ args: [[1, 3, 5, 7], 5], expected: 2 }, { args: [[1, 3, 5, 7], 4], expected: -1 }, { args: [[], 1], expected: -1 }],
  gen: (n) => [Array.from({ length: n }, (_, i) => i), -1],
  sizes: [1000, 10000, 100000, 1000000],
};
