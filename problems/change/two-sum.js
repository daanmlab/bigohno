export default {
  id: "two-sum",
  title: "Two sum",
  difficulty: "easy",
  fn: "twoSum",
  task: "Return the indexes [i, j] (i < j) of the two numbers that add up to target, or null if there are none.",
  n: "n is the length of nums.",
  from: { time: "n2", space: "1" },
  target: { time: "n" },
  start: `function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return null;
}`,
  reference: `function twoSum(nums, target) {
  const indexOf = new Map();                 @@ value → index of its first appearance.
  for (let j = 0; j < nums.length; j++) {    @@ [n] One pass.
    const need = target - nums[j];           @@ The partner we would need for nums[j].
    if (indexOf.has(need)) return [indexOf.get(need), j];  @@ O(1) lookup replaces the inner loop.
    if (!indexOf.has(nums[j])) indexOf.set(nums[j], j);    @@ ]
  }
  return null;                               @@ O(n) time, O(n) space for the map.
}`,
  explanation: "For each number there is exactly one partner value that works: target − x. Remember the numbers you have passed in a Map and look the partner up in O(1).",
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 2, 4], 6], expected: [1, 2] },
    { args: [[1, 2, 3], 100], expected: null },
    { args: [[5, 5], 10], expected: [0, 1] },
  ],
  sizes: [500, 1000, 2000, 4000, 8000],
  gen: (n) => [Array.from({ length: n }, (_, i) => i * 2), -1],
};
