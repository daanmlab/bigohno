export default {
  id: "hanoi-moves",
  title: "Tower of Hanoi moves",
  difficulty: "medium",
  n: "n is the number of disks.",
  time: "2n",
  space: "n",
  summary: "Each call makes two calls on n − 1, so the count doubles with every disk: 2ⁿ − 1 moves. The stack holds one chain of calls, n deep: O(n) space.",
  code: {
    js: `function hanoi(n) {
  if (n === 0) return 0;                      @@ The chain of calls is n deep: O(n) stack space.
  return hanoi(n - 1)                         @@ Move n − 1 disks out of the way,
       + 1                                    @@ move the biggest disk,
       + hanoi(n - 1);                        @@ move the n − 1 disks back on top. Two calls on n − 1: 2ⁿ − 1 calls.
}`,
    python: `def hanoi(n):
    if n == 0:                                @@ The chain of calls is n deep: O(n) stack space.
        return 0
    return (hanoi(n - 1)                      @@ Move n − 1 disks out of the way,
            + 1                               @@ move the biggest disk,
            + hanoi(n - 1))                   @@ move the n − 1 disks back on top. Two calls on n − 1: 2ⁿ − 1 calls.`,
    c: `long hanoi(int n) {
  if (n == 0) return 0;                       @@ The chain of calls is n deep: O(n) stack space.
  return hanoi(n - 1)                         @@ Move n − 1 disks out of the way,
       + 1                                    @@ move the biggest disk,
       + hanoi(n - 1);                        @@ move the n − 1 disks back on top. Two calls on n − 1: 2ⁿ − 1 calls.
}`,
  },
  fn: "hanoi",
  tests: [{ args: [0], expected: 0 }, { args: [1], expected: 1 }, { args: [3], expected: 7 }, { args: [10], expected: 1023 }],
  gen: (n) => [n],
  sizes: [10, 12, 14, 16, 18],
};
