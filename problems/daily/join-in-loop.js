export default {
  id: "join-in-loop",
  title: "Join inside the loop",
  difficulty: "hard",
  n: "n is the number of words.",
  time: "n2",
  space: "n",
  measure: "time",
  summary: "join walks every word so far, and it runs once per word: 1 + 2 + … + n = O(n²). Each joined string is dropped before the next, so only O(n) is held at once.",
  langSummary: { python: "join walks every word so far, and it runs once per word: 1 + 2 + … + n = O(n²). Each joined string is dropped before the next, so only O(n) is held at once.", c: "The inner loop re-adds every length so far, once per word: 1 + 2 + … + n = O(n²). The kept array holds n values: O(n) space." },
  code: {
    js: `function lineLengths(words) {
  const line = [];                            @@ Grows to n words: O(n) space.
  const lengths = [];
  for (const w of words) {                    @@ [n] One pass per word.
    line.push(w);
    lengths.push(line.join(" ").length);      @@ join walks every word so far: up to n per pass. The string is dropped after. ]
  }
  return lengths;                             @@ 1 + 2 + … + n = O(n²).
}`,
    python: `def line_lengths(words):
    line = []                                 @@ Grows to n words: O(n) space.
    lengths = []
    for w in words:                           @@ [n] One pass per word.
        line.append(w)
        lengths.append(len(" ".join(line)))   @@ join walks every word so far: up to n per pass. The string is dropped after. ]
    return lengths                            @@ 1 + 2 + … + n = O(n²).`,
    c: `int *line_lengths(const char **words, int n) {
  int *lengths = malloc(n * sizeof *lengths); @@ n lengths: O(n) space.
  for (int i = 0; i < n; i++) {               @@ [n] One pass per word.
    int len = i;                              @@ The spaces between words.
    for (int j = 0; j <= i; j++) {            @@ [i] Re-adds every word so far: up to n per pass.
      len += strlen(words[j]);                @@ ]
    }
    lengths[i] = len;                         @@ ]
  }
  return lengths;                             @@ 1 + 2 + … + n = O(n²).
}`,
  },
  fn: "lineLengths",
  tests: [{ args: [["a", "bb", "c"]], expected: [1, 4, 6] }, { args: [[]], expected: [] }],
  gen: (n) => [Array.from({ length: n }, () => "w")],
  sizes: [250, 500, 1000, 2000],
};
