export default {
  id: "reverse-in-place",
  title: "Reverse in place",
  difficulty: "easy",
  fn: "reverseInPlace",
  task: "Reverse the array and return it. Do not use .reverse().",
  n: "n is the length of items.",
  from: { time: "n", space: "n" },
  target: { space: "1" },
  start: `function reverseInPlace(items) {
  const copy = [];
  for (let i = items.length - 1; i >= 0; i--) {
    copy.push(items[i]);
  }
  for (let i = 0; i < items.length; i++) {
    items[i] = copy[i];
  }
  return items;
}`,
  reference: `function reverseInPlace(items) {
  let i = 0;                                  @@ Two indexes: the only extra memory. O(1) space.
  let j = items.length - 1;
  while (i < j) {                             @@ [n/2] They meet in the middle: n/2 swaps.
    const tmp = items[i];                     @@ Swap the ends.
    items[i] = items[j];
    items[j] = tmp;
    i++;
    j--;                                      @@ ]
  }
  return items;                               @@ Same array object, now reversed. O(n) time.
}`,
  explanation: "The copy exists only to remember values before they are overwritten. Swapping the two ends keeps both values alive with one temporary variable.",
  tests: [
    { args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] },
    { args: [[1, 2, 3]], expected: [3, 2, 1] },
    { args: [[]], expected: [] },
    { args: [["a"]], expected: ["a"] },
  ],
  sizes: [1000, 2000, 4000, 8000, 16000, 32000],
  gen: (n) => [Array.from({ length: n }, (_, i) => i)],
};
