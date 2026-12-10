export default {
  id: "has-duplicate",
  title: "Duplicate check",
  difficulty: "easy",
  fn: "hasDuplicate",
  task: "Return true if any value appears more than once in nums.",
  n: "n is the length of nums.",
  from: { time: "n2", space: "1" },
  target: { time: "n" },
  start: `function hasDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}`,
  reference: `function hasDuplicate(nums) {
  const seen = new Set();          @@ A hash set: add and has are O(1) on average.
  for (const x of nums) {          @@ [n] One pass instead of a pass per element.
    if (seen.has(x)) return true;  @@ Membership check without a second loop.
    seen.add(x);                   @@ ]
  }
  return false;                    @@ O(n) time. The set costs O(n) space: we traded memory for time.
}`,
  explanation: "The inner loop only asks one question: have I seen this value before? A Set answers that in O(1), so the inner loop disappears.",
  tests: [
    { args: [[1, 2, 3, 4]], expected: false },
    { args: [[1, 2, 3, 1]], expected: true },
    { args: [[]], expected: false },
    { args: [[7, 7]], expected: true },
    { args: [[5, -1, 3, -1, 9]], expected: true },
  ],
  sizes: [500, 1000, 2000, 4000, 8000],
  gen: (n, rand) => [Array.from({ length: n }, (_, i) => i * 3 + 1)],
};
