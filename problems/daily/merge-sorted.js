export default {
  id: "merge-sorted",
  title: "Merge two sorted arrays",
  difficulty: "medium",
  n: "n is the total length of a and b.",
  time: "n",
  space: "n",
  summary: "Three loops, but together they copy each value exactly once: O(n) time. The output holds all n values: O(n) space.",
  code: {
    js: `function merge(a, b) {
  const out = [];                             @@ All n values: O(n) space.
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {      @@ [n] Each pass takes one value from a or b.
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);                    @@ ]
  }
  while (i < a.length) out.push(a[i++]);      @@ The leftovers of one side.
  while (j < b.length) out.push(b[j++]);
  return out;                                 @@ Each value is copied once: O(n).
}`,
    python: `def merge(a, b):
    out = []                                  @@ All n values: O(n) space.
    i = j = 0
    while i < len(a) and j < len(b):          @@ [n] Each pass takes one value from a or b.
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1                            @@ ]
    out.extend(a[i:])                         @@ The leftovers of one side.
    out.extend(b[j:])
    return out                                @@ Each value is copied once: O(n).`,
    c: `int *merge(const int *a, int na, const int *b, int nb) {
  int *out = malloc((na + nb) * sizeof *out); @@ All n values: O(n) space.
  int i = 0, j = 0, k = 0;
  while (i < na && j < nb) {                  @@ [n] Each pass takes one value from a or b.
    if (a[i] <= b[j]) out[k++] = a[i++];
    else out[k++] = b[j++];                   @@ ]
  }
  while (i < na) out[k++] = a[i++];           @@ The leftovers of one side.
  while (j < nb) out[k++] = b[j++];
  return out;                                 @@ Each value is copied once: O(n).
}`,
  },
  fn: "merge",
  tests: [{ args: [[1, 4], [2, 3, 5]], expected: [1, 2, 3, 4, 5] }, { args: [[], [1]], expected: [1] }, { args: [[], []], expected: [] }],
  gen: (n) => [Array.from({ length: n >> 1 }, (_, i) => 2 * i), Array.from({ length: n >> 1 }, (_, i) => 2 * i + 1)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
