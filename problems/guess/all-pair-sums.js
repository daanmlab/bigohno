export default {
  id: "all-pair-sums",
  title: "Every pair sum, stored",
  difficulty: "medium",
  n: "n is the length of nums.",
  time: "n2",
  space: "n2",
  summary: "Two nested loops of n produce n² sums, and every one is stored. The output size sets the space.",
  code: {
    js: `function pairSums(nums) {
  const sums = [];                           @@ Will hold n × n numbers: O(n²) space.
  for (const a of nums) {                    @@ [n] n passes.
    for (const b of nums) {                  @@ [n] n passes for each a.
      sums.push(a + b);                      @@ One new element per pass: n² elements. ]]
    }
  }
  return sums;
}`,
    python: `def pair_sums(nums):
    sums = []                                @@ Will hold n × n numbers: O(n²) space.
    for a in nums:                           @@ [n] n passes.
        for b in nums:                       @@ [n] n passes for each a.
            sums.append(a + b)               @@ One new element per pass: n² elements. ]]
    return sums`,
  },
};
