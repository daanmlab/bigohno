export default {
  id: "reversed-copy",
  title: "Reversed copy",
  difficulty: "easy",
  n: "n is the length of items.",
  time: "n",
  space: "n",
  summary: "One pass over the input, and the output array grows to n elements. The output counts as space used.",
  code: {
    js: `function reversed(items) {
  const out = [];                               @@ This array will hold n elements: O(n) space.
  for (let i = items.length - 1; i >= 0; i--) { @@ [n] One pass, from the back.
    out.push(items[i]);                         @@ push is O(1) amortised; it adds one element. ]
  }
  return out;
}`,
    python: `def reversed_copy(items):
    out = []                                    @@ This list will hold n elements: O(n) space.
    for i in range(len(items) - 1, -1, -1):     @@ [n] One pass, from the back.
        out.append(items[i])                    @@ append is O(1) amortised; it adds one element. ]
    return out`,
    c: `int *reversed(const int *items, int n) {
  int *out = malloc(n * sizeof *out);   @@ A new block of n ints: O(n) space.
  for (int i = 0; i < n; i++) {         @@ [n] One pass.
    out[i] = items[n - 1 - i];          @@ One write per pass, from the back of items. ]
  }
  return out;                           @@ The caller frees it.
}`,
  },
};
