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
  },
};
