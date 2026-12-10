export default {
  id: "hidden-includes",
  title: "Unique values, hidden loop",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n2",
  space: "n",
  summary: "Only one loop is visible, but includes (or `in` on a list) scans the whole list. n passes × up to n scans = O(n²).",
  code: {
    js: `function unique(nums) {
  const seen = [];                           @@ Can grow to n elements: O(n) space.
  for (const x of nums) {                    @@ [n] One visible loop: n passes.
    if (!seen.includes(x)) {                 @@ includes is a loop in disguise: it scans up to n elements.
      seen.push(x);                          @@ ]
    }
  }
  return seen;                               @@ n × n in the worst case (all values distinct): O(n²).
}`,
    python: `def unique(nums):
    seen = []                                @@ Can grow to n elements: O(n) space.
    for x in nums:                           @@ [n] One visible loop: n passes.
        if x not in seen:                    @@ "in" on a list is a loop in disguise: it scans up to n elements.
            seen.append(x)                   @@ ]
    return seen                              @@ n × n in the worst case (all values distinct): O(n²).`,
  },
};
