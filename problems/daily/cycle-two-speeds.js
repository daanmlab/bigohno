export default {
  id: "cycle-two-speeds",
  title: "Cycle check at two speeds",
  difficulty: "medium",
  n: "next has n nodes; next[i] is the node after i, or −1 at the end. The walk starts at node 0.",
  time: "n",
  space: "1",
  summary: "fast gains one step on slow every pass, so inside a cycle it catches up within n passes. Without a cycle it hits the end in n/2. Two indexes: O(1) space.",
  code: {
    js: `function hasCycle(next) {
  let slow = 0;                               @@ Two indexes, no visited set: O(1) space.
  let fast = 0;
  while (fast !== -1 && next[fast] !== -1) {  @@ [n] fast gains one step per pass: it meets slow or ends within n passes.
    slow = next[slow];
    fast = next[next[fast]];
    if (slow === fast) return true;           @@ ]
  }
  return false;
}`,
    python: `def has_cycle(nxt):
    slow = fast = 0                           @@ Two indexes, no visited set: O(1) space.
    while fast != -1 and nxt[fast] != -1:     @@ [n] fast gains one step per pass: it meets slow or ends within n passes.
        slow = nxt[slow]
        fast = nxt[nxt[fast]]
        if slow == fast:
            return True                       @@ ]
    return False`,
    c: `bool has_cycle(const int *next) {
  int slow = 0;                               @@ Two indexes, no visited set: O(1) space.
  int fast = 0;
  while (fast != -1 && next[fast] != -1) {    @@ [n] fast gains one step per pass: it meets slow or ends within n passes.
    slow = next[slow];
    fast = next[next[fast]];
    if (slow == fast) return true;            @@ ]
  }
  return false;
}`,
  },
  fn: "hasCycle",
  tests: [{ args: [[1, 2, -1]], expected: false }, { args: [[1, 2, 0]], expected: true }, { args: [[-1]], expected: false }, { args: [[1, 2, 3, 1]], expected: true }],
  gen: (n) => [Array.from({ length: n }, (_, i) => (i + 1) % n)],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
