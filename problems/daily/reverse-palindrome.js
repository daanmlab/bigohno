export default {
  id: "reverse-palindrome",
  title: "Palindrome by reversing",
  difficulty: "medium",
  n: "n is the length of s.",
  time: "n",
  space: "n",
  summary: "One line, but it builds a reversed copy of all n characters: O(n) time and O(n) space. Two indexes from both ends would need O(1) space.",
  langSummary: { python: "One line, but s[::-1] builds a reversed copy of all n characters: O(n) time and O(n) space. Two indexes from both ends would need O(1) space.", c: "It builds a reversed copy of all n characters before the compare: O(n) time and O(n) space. Two indexes from both ends would need O(1) space." },
  code: {
    js: `function isPalindrome(s) {
  const reversed = s.split("").reverse().join("");  @@ split, reverse and join each walk n characters. The copy holds n characters: O(n) space.
  return reversed === s;                      @@ The compare is O(n) too.
}`,
    python: `def is_palindrome(s):
    return s == s[::-1]                       @@ s[::-1] builds a reversed copy of n characters: O(n) space. The compare is O(n).`,
    c: `bool is_palindrome(const char *s, int n) {
  char *r = malloc(n + 1);                    @@ A reversed copy of n characters: O(n) space.
  for (int i = 0; i < n; i++) r[i] = s[n - 1 - i];  @@ One pass to fill it: O(n).
  r[n] = '\\0';
  bool same = memcmp(r, s, n) == 0;           @@ The compare is O(n) too.
  free(r);
  return same;
}`,
  },
  fn: "isPalindrome",
  tests: [{ args: ["racecar"], expected: true }, { args: ["ab"], expected: false }, { args: [""], expected: true }],
  gen: (n) => ["a".repeat(n)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
