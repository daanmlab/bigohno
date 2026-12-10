export default {
  id: "first-and-last",
  title: "First and last",
  difficulty: "easy",
  n: "n is the length of items.",
  time: "1",
  space: "1",
  summary: "Index access does not depend on the length. No loop, no copy: constant time and space.",
  code: {
    js: `function firstAndLast(items) {
  if (items.length === 0) return null;   @@ Reading .length is O(1): arrays store it.
  const first = items[0];                @@ Index access jumps straight to the slot.
  const last = items[items.length - 1];  @@ Still one jump, even for the last slot.
  return first + last;                   @@ No loop anywhere, so the cost never grows with n.
}`,
    python: `def first_and_last(items):
    if not items:                     @@ len() and truthiness are O(1) on a list.
        return None
    first = items[0]                  @@ Index access jumps straight to the slot.
    last = items[-1]                  @@ Negative index is still one jump.
    return first + last               @@ No loop anywhere, so the cost never grows with n.`,
    c: `int firstAndLast(const int *items, int n) {
  if (n == 0) return 0;                  @@ C passes the length in: reading n is O(1).
  int first = items[0];                  @@ Index access jumps straight to the slot.
  int last = items[n - 1];               @@ Still one jump, even for the last slot.
  return first + last;                   @@ No loop anywhere, so the cost never grows with n.
}`,
  },
};
