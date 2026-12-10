export default {
  id: "max-subarray",
  title: "Largest subarray sum",
  difficulty: "medium",
  fn: "maxSubarray",
  task: "Return the largest sum of a non-empty run of consecutive elements.",
  n: "n is the length of nums.",
  from: { time: "n2", space: "1" },
  target: { time: "n" },
  start: `function maxSubarray(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum > best) best = sum;
    }
  }
  return best;
}`,
  reference: `function maxSubarray(nums) {
  let best = nums[0];
  let endingHere = nums[0];                   @@ Best sum of a run that ends at the current index.
  for (let i = 1; i < nums.length; i++) {     @@ [n] One pass.
    endingHere = Math.max(nums[i], endingHere + nums[i]);  @@ Extend the run, or start fresh if the run so far is negative.
    best = Math.max(best, endingHere);        @@ ]
  }
  return best;                                @@ Kadane's algorithm: O(n) time, O(1) space.
}`,
  explanation: "A run that ends at index i is either nums[i] alone or the best run ending at i − 1 plus nums[i]. Carry that one number forward instead of restarting the sum for every i.",
  tests: [
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
    { args: [[1]], expected: 1 },
    { args: [[-3, -1, -2]], expected: -1 },
    { args: [[5, 4, -1, 7, 8]], expected: 23 },
  ],
  sizes: [500, 1000, 2000, 4000, 8000],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(201) - 100)],
};
