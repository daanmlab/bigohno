export default {
  id: "rotate-reversal",
  title: "Rotate by three reversals",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n",
  space: "1",
  summary: "Three reversals, each at most n/2 swaps: O(n) time, however big k is. The swaps reuse the array: O(1) extra space.",
  code: {
    js: `function rotate(nums, k) {
  if (nums.length === 0) return nums;
  k %= nums.length;                           @@ k ≥ n adds nothing: work stays O(n).
  reverse(nums, 0, nums.length - 1);          @@ Reverse all: n/2 swaps.
  reverse(nums, 0, k - 1);                    @@ Reverse the first k.
  reverse(nums, k, nums.length - 1);          @@ Reverse the rest. 3 × O(n) = O(n).
  return nums;
}

function reverse(a, lo, hi) {
  while (lo < hi) {                           @@ [n/2] Swaps from both ends in place: O(1) extra space.
    const t = a[lo];
    a[lo++] = a[hi];
    a[hi--] = t;                              @@ ]
  }
}`,
    python: `def rotate(nums, k):
    if not nums:
        return nums
    k %= len(nums)                            @@ k ≥ n adds nothing: work stays O(n).
    reverse(nums, 0, len(nums) - 1)           @@ Reverse all: n/2 swaps.
    reverse(nums, 0, k - 1)                   @@ Reverse the first k.
    reverse(nums, k, len(nums) - 1)           @@ Reverse the rest. 3 × O(n) = O(n).
    return nums

def reverse(a, lo, hi):
    while lo < hi:                            @@ [n/2] Swaps from both ends in place: O(1) extra space.
        a[lo], a[hi] = a[hi], a[lo]
        lo += 1
        hi -= 1                               @@ ]`,
    c: `static void reverse(int *a, int lo, int hi) {
  while (lo < hi) {                           @@ [n/2] Swaps from both ends in place: O(1) extra space.
    int t = a[lo];
    a[lo++] = a[hi];
    a[hi--] = t;                              @@ ]
  }
}

void rotate(int *nums, int n, int k) {
  if (n == 0) return;
  k %= n;                                     @@ k ≥ n adds nothing: work stays O(n).
  reverse(nums, 0, n - 1);                    @@ Reverse all: n/2 swaps.
  reverse(nums, 0, k - 1);                    @@ Reverse the first k.
  reverse(nums, k, n - 1);                    @@ Reverse the rest. 3 × O(n) = O(n).
}`,
  },
  fn: "rotate",
  tests: [{ args: [[1, 2, 3, 4, 5], 2], expected: [4, 5, 1, 2, 3] }, { args: [[], 3], expected: [] }, { args: [[1, 2], 0], expected: [1, 2] }, { args: [[1, 2, 3], 4], expected: [3, 1, 2] }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(100)), n >> 1],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
