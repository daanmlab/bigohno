export default {
  id: "letter-counts",
  title: "Anagram by letter counts",
  difficulty: "medium",
  n: "n is the length of a and b, in lowercase letters.",
  time: "n",
  space: "1",
  summary: "One pass over the strings: O(n). The count array has 26 slots whatever n is: O(1) space.",
  code: {
    js: `function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const counts = new Array(26).fill(0);       @@ 26 counters, whatever n is: O(1) space.
  for (let i = 0; i < a.length; i++) {        @@ [n] One pass over both strings.
    counts[a.charCodeAt(i) - 97]++;
    counts[b.charCodeAt(i) - 97]--;           @@ ]
  }
  return counts.every((c) => c === 0);        @@ 26 checks: a constant.
}`,
    python: `def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = [0] * 26                         @@ 26 counters, whatever n is: O(1) space.
    for i in range(len(a)):                   @@ [n] One pass over both strings.
        counts[ord(a[i]) - 97] += 1
        counts[ord(b[i]) - 97] -= 1           @@ ]
    return all(c == 0 for c in counts)        @@ 26 checks: a constant.`,
    c: `bool is_anagram(const char *a, const char *b, int n) {
  int counts[26] = {0};                       @@ 26 counters, whatever n is: O(1) space.
  for (int i = 0; i < n; i++) {               @@ [n] One pass over both strings.
    counts[a[i] - 'a']++;
    counts[b[i] - 'a']--;                     @@ ]
  }
  for (int k = 0; k < 26; k++) {              @@ 26 checks: a constant.
    if (counts[k] != 0) return false;
  }
  return true;
}`,
  },
  fn: "isAnagram",
  tests: [{ args: ["listen", "silent"], expected: true }, { args: ["ab", "aa"], expected: false }, { args: ["", ""], expected: true }],
  gen: (n, rand) => { const s = Array.from({ length: n }, () => String.fromCharCode(97 + rand(26))); return [s.join(""), s.reverse().join("")]; },
  sizes: [1000, 2000, 4000, 8000, 16000],
};
