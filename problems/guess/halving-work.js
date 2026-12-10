export default {
  id: "halving-work",
  title: "Halve and scan",
  difficulty: "hard",
  n: "n is hi − lo, the size of the range.",
  time: "n",
  space: "logn",
  summary: "Each call scans its range and recurses on one half: n + n/2 + n/4 + … < 2n, so O(n). The recursion is log₂ n deep: O(log n) stack space.",
  code: {
    js: `function countEven(nums, lo = 0, hi = nums.length) {
  if (hi - lo <= 1) return hi > lo && nums[lo] % 2 === 0 ? 1 : 0;
  let evens = 0;
  for (let i = lo; i < hi; i++) {            @@ [hi − lo] Scans the whole current range.
    if (nums[i] % 2 === 0) evens++;          @@ ]
  }
  const mid = (lo + hi) >> 1;
  return evens + countEven(nums, lo, mid);   @@ One recursive call on half the range. Work: n + n/2 + n/4 + … ≤ 2n.
}                                            @@ The halving chain is log₂ n frames deep: O(log n) space.`,
    python: `def count_even(nums, lo=0, hi=None):
    if hi is None:
        hi = len(nums)
    if hi - lo <= 1:
        return 1 if hi > lo and nums[lo] % 2 == 0 else 0
    evens = 0
    for i in range(lo, hi):                  @@ [hi − lo] Scans the whole current range.
        if nums[i] % 2 == 0:
            evens += 1                       @@ ]
    mid = (lo + hi) // 2
    return evens + count_even(nums, lo, mid) @@ One recursive call on half the range. Work: n + n/2 + n/4 + … ≤ 2n.
                                             @@ The halving chain is log₂ n frames deep: O(log n) space.`,
    c: `int countEven(const int *nums, int lo, int hi) {
  if (hi - lo <= 1) return hi > lo && nums[lo] % 2 == 0;
  int evens = 0;
  for (int i = lo; i < hi; i++) {            @@ [hi − lo] Scans the whole current range.
    if (nums[i] % 2 == 0) evens++;           @@ ]
  }
  int mid = lo + (hi - lo) / 2;
  return evens + countEven(nums, lo, mid);   @@ One recursive call on half the range. Work: n + n/2 + n/4 + … ≤ 2n.
}                                            @@ The halving chain is log₂ n frames deep: O(log n) space.`,
  },
};
