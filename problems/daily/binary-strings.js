export default {
  id: "binary-strings",
  title: "Every binary string of length n",
  difficulty: "hard",
  n: "n is the length of each string.",
  time: "n2n",
  space: "n2n",
  summary: "There are 2ⁿ strings, and building each one with join copies n characters. 2ⁿ × n = O(n·2ⁿ) for both time and the returned strings.",
  langSummary: { python: "There are 2ⁿ strings, and building each one with join copies n characters. 2ⁿ × n = O(n·2ⁿ) for both time and the returned strings.", c: "There are 2ⁿ strings, and each memcpy copies n characters. 2ⁿ × n = O(n·2ⁿ) for both time and the returned strings." },
  code: {
    js: `function binaryStrings(n) {
  const out = [];                             @@ 2ⁿ strings of n characters: O(n·2ⁿ) space.
  const bits = [];
  function build() {                          @@ Two calls per level, n levels: 2ⁿ leaves.
    if (bits.length === n) {
      out.push(bits.join(""));                @@ join copies n characters at every leaf: 2ⁿ × n.
      return;
    }
    bits.push("0"); build(); bits.pop();
    bits.push("1"); build(); bits.pop();
  }
  build();
  return out;
}`,
    python: `def binary_strings(n):
    out = []                                  @@ 2ⁿ strings of n characters: O(n·2ⁿ) space.
    bits = []
    def build():                              @@ Two calls per level, n levels: 2ⁿ leaves.
        if len(bits) == n:
            out.append("".join(bits))         @@ join copies n characters at every leaf: 2ⁿ × n.
            return
        for b in "01":
            bits.append(b)
            build()
            bits.pop()
    build()
    return out`,
    c: `static void build(char *bits, int i, int n, char **out, int *count) {  @@ Two calls per level, n levels: 2ⁿ leaves.
  if (i == n) {
    out[*count] = malloc(n + 1);
    memcpy(out[*count], bits, n + 1);         @@ Copies n characters at every leaf: 2ⁿ × n.
    (*count)++;
    return;
  }
  bits[i] = '0'; build(bits, i + 1, n, out, count);
  bits[i] = '1'; build(bits, i + 1, n, out, count);
}

char **binary_strings(int n) {
  char **out = malloc(((size_t)1 << n) * sizeof *out);  @@ 2ⁿ strings of n characters: O(n·2ⁿ) space.
  char *bits = malloc(n + 1);
  bits[n] = '\\0';
  int count = 0;
  build(bits, 0, n, out, &count);
  free(bits);
  return out;
}`,
  },
  fn: "binaryStrings",
  tests: [{ args: [2], expected: ["00", "01", "10", "11"] }, { args: [0], expected: [""] }, { args: [3], expected: ["000", "001", "010", "011", "100", "101", "110", "111"] }],
  gen: (n) => [n],
  sizes: [8, 10, 12, 14],
};
