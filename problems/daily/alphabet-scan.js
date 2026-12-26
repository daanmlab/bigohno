export default {
  id: "alphabet-scan",
  title: "26 letters per character",
  difficulty: "medium",
  n: "n is the length of s, in lowercase letters.",
  time: "n",
  space: "1",
  summary: "The inner loop always runs 26 times, whatever n is. A fixed count is a constant: 26 × n = O(n).",
  code: {
    js: `function letterRank(s) {
  let total = 0;                                  @@ One running total: O(1) space.
  for (const ch of s) {                           @@ [n] One pass per character.
    for (let k = 0; k < 26; k++) {                @@ [26] Always 26 passes, whatever n is: a constant.
      if (ch.charCodeAt(0) === 97 + k) total += k;  @@ ]]
    }
  }
  return total;                                   @@ 26 × n is still O(n).
}`,
    python: `def letter_rank(s):
    total = 0                                     @@ One running total: O(1) space.
    for ch in s:                                  @@ [n] One pass per character.
        for k in range(26):                       @@ [26] Always 26 passes, whatever n is: a constant.
            if ord(ch) == 97 + k:
                total += k                        @@ ]]
    return total                                  @@ 26 × n is still O(n).`,
    c: `long letter_rank(const char *s, int n) {
  long total = 0;                                 @@ One running total: O(1) space.
  for (int i = 0; i < n; i++) {                   @@ [n] One pass per character.
    for (int k = 0; k < 26; k++) {                @@ [26] Always 26 passes, whatever n is: a constant.
      if (s[i] == 'a' + k) total += k;            @@ ]]
    }
  }
  return total;                                   @@ 26 × n is still O(n).
}`,
  },
  fn: "letterRank",
  tests: [{ args: ["abc"], expected: 3 }, { args: ["z"], expected: 25 }, { args: [""], expected: 0 }],
  gen: (n, rand) => [Array.from({ length: n }, () => String.fromCharCode(97 + rand(26))).join("")],
  sizes: [500, 1000, 2000, 4000, 8000],
};
