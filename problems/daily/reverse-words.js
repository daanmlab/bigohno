export default {
  id: "reverse-words",
  title: "Reverse the words",
  difficulty: "medium",
  n: "n is the length of s.",
  time: "n",
  space: "n",
  summary: "split, reverse and join each walk the string or its words once: O(n). The word list and the new string hold n characters: O(n) space.",
  langSummary: { c: "Each character is looked at once and copied once: O(n). The new string holds n characters: O(n) space." },
  code: {
    js: `function reverseWords(s) {
  const words = s.split(" ");                 @@ split walks n characters and copies them into words: O(n) space.
  words.reverse();                            @@ In place, one pass over the words.
  return words.join(" ");                     @@ join builds a new string of n characters: O(n).
}`,
    python: `def reverse_words(s):
    words = s.split(" ")                      @@ split walks n characters and copies them into words: O(n) space.
    words.reverse()                           @@ In place, one pass over the words.
    return " ".join(words)                    @@ join builds a new string of n characters: O(n).`,
    c: `char *reverse_words(const char *s, int n) {
  char *out = malloc(n + 1);                  @@ The new string: n characters, O(n) space.
  int k = 0, end = n;
  for (int i = n - 1; i >= -1; i--) {         @@ [n] One pass from the end.
    if (i == -1 || s[i] == ' ') {             @@ A word ends here: copy it once.
      memcpy(out + k, s + i + 1, end - i - 1);
      k += end - i - 1;
      if (i >= 0) out[k++] = ' ';
      end = i;
    }                                         @@ ]
  }
  out[k] = '\\0';
  return out;                                 @@ Each character is copied once: O(n).
}`,
  },
  fn: "reverseWords",
  tests: [{ args: ["the sky is blue"], expected: "blue is sky the" }, { args: ["a"], expected: "a" }],
  gen: (n) => ["ab ".repeat(n).slice(0, n)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
