export default {
  id: "all-substrings",
  title: "Every substring, copied",
  difficulty: "hard",
  n: "n is the length of s.",
  time: "n3",
  space: "n3",
  summary: "There are about n²/2 substrings, and each slice copies up to n characters. The copies add up to about n³/6 characters: O(n³) time and space.",
  langSummary: { python: "There are about n²/2 substrings, and each s[i:j] copies up to n characters. The copies add up to about n³/6 characters: O(n³) time and space.", c: "There are about n²/2 substrings, and each memcpy copies up to n characters. The copies add up to about n³/6 characters: O(n³) time and space." },
  code: {
    js: `function substrings(s) {
  const out = [];                             @@ About n²/2 strings of average length n/3: O(n³) characters.
  for (let i = 0; i < s.length; i++) {        @@ [n] Each start.
    for (let j = i + 1; j <= s.length; j++) { @@ [n] Each end.
      out.push(s.slice(i, j));                @@ slice copies j − i characters: up to n per call. ]]
    }
  }
  return out;                                 @@ n² slices × O(n) per copy = O(n³).
}`,
    python: `def substrings(s):
    out = []                                  @@ About n²/2 strings of average length n/3: O(n³) characters.
    for i in range(len(s)):                   @@ [n] Each start.
        for j in range(i + 1, len(s) + 1):    @@ [n] Each end.
            out.append(s[i:j])                @@ s[i:j] copies j − i characters: up to n per slice. ]]
    return out                                @@ n² slices × O(n) per copy = O(n³).`,
    c: `char **substrings(const char *s, int n, int *count) {
  char **out = malloc((size_t)n * (n + 1) / 2 * sizeof *out);  @@ About n²/2 strings of average length n/3: O(n³) characters.
  *count = 0;
  for (int i = 0; i < n; i++) {               @@ [n] Each start.
    for (int j = i + 1; j <= n; j++) {        @@ [n] Each end.
      char *t = malloc(j - i + 1);
      memcpy(t, s + i, j - i);                @@ memcpy copies j − i characters: up to n per call.
      t[j - i] = '\\0';
      out[(*count)++] = t;                    @@ ]]
    }
  }
  return out;                                 @@ n² copies × O(n) per copy = O(n³).
}`,
  },
  fn: "substrings",
  tests: [{ args: ["abc"], expected: ["a", "ab", "abc", "b", "bc", "c"] }, { args: [""], expected: [] }],
  gen: (n) => ["ab".repeat(n).slice(0, n)],
  sizes: [20, 40, 60, 80, 100],
};
