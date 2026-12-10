export default {
  id: "subsets",
  title: "All subsets",
  difficulty: "hard",
  n: "n is the length of items.",
  time: "n2n",
  space: "n2n",
  summary: "There are 2ⁿ subsets, and copying each one costs up to n. The result itself holds 2ⁿ lists of average length n/2.",
  code: {
    js: `function subsets(items) {
  const result = [[]];                       @@ Starts with the empty subset.
  for (const x of items) {                   @@ [n] One pass per item.
    const size = result.length;              @@ result doubles every pass: 1, 2, 4 … 2ⁿ.
    for (let i = 0; i < size; i++) {         @@ [2ⁱ] Visit every subset made so far.
      result.push([...result[i], x]);        @@ Copying a subset costs its length, up to n. ]]
    }
  }
  return result;                             @@ 2ⁿ subsets × up to n elements each: O(n·2ⁿ) time and space.
}`,
    python: `def subsets(items):
    result = [[]]                            @@ Starts with the empty subset.
    for x in items:                          @@ [n] One pass per item.
        size = len(result)                   @@ result doubles every pass: 1, 2, 4 … 2ⁿ.
        for i in range(size):                @@ [2ⁱ] Visit every subset made so far.
            result.append(result[i] + [x])   @@ Copying a subset costs its length, up to n. ]]
    return result                            @@ 2ⁿ subsets × up to n elements each: O(n·2ⁿ) time and space.`,
    c: `int **subsets(const int *items, int n, int *lens) {   @@ lens gets each subset's length; the caller sizes it 2ⁿ.
  int **result = malloc(((size_t)1 << n) * sizeof *result);  @@ Room for 2ⁿ subsets.
  result[0] = malloc(sizeof **result);       @@ Starts with the empty subset.
  lens[0] = 0;
  int count = 1;
  for (int k = 0; k < n; k++) {              @@ [n] One pass per item.
    int size = count;                        @@ count doubles every pass: 1, 2, 4 … 2ⁿ.
    for (int i = 0; i < size; i++) {         @@ [2ᵏ] Visit every subset made so far.
      int *s = malloc((lens[i] + 1) * sizeof *s);
      memcpy(s, result[i], lens[i] * sizeof *s);  @@ Copying a subset costs its length, up to n.
      s[lens[i]] = items[k];
      lens[count] = lens[i] + 1;
      result[count++] = s;                   @@ ]]
    }
  }
  return result;                             @@ 2ⁿ subsets × up to n elements each: O(n·2ⁿ) time and space.
}`,
  },
};
