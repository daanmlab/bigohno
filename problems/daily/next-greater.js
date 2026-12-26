export default {
  id: "next-greater",
  title: "Next greater value with a stack",
  difficulty: "hard",
  n: "n is the length of nums.",
  time: "n",
  space: "n",
  summary: "Each index goes on the stack once and comes off at most once. The while loop runs n times in total, not n times per pass: O(n).",
  code: {
    js: `function nextGreater(nums) {
  const out = new Array(nums.length).fill(-1);  @@ The answer: n slots, O(n) space.
  const stack = [];                             @@ Indexes still waiting for a bigger value: up to n.
  for (let i = 0; i < nums.length; i++) {       @@ [n] One pass over nums.
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {  @@ Each index is popped at most once: n pops in total, not n per pass.
      out[stack.pop()] = nums[i];
    }
    stack.push(i);                              @@ ]
  }
  return out;
}`,
    python: `def next_greater(nums):
    out = [-1] * len(nums)                      @@ The answer: n slots, O(n) space.
    stack = []                                  @@ Indexes still waiting for a bigger value: up to n.
    for i in range(len(nums)):                  @@ [n] One pass over nums.
        while stack and nums[stack[-1]] < nums[i]:  @@ Each index is popped at most once: n pops in total, not n per pass.
            out[stack.pop()] = nums[i]
        stack.append(i)                         @@ ]
    return out`,
    c: `int *next_greater(const int *nums, int n) {
  int *out = malloc(n * sizeof *out);           @@ The answer: n slots, O(n) space.
  int *stack = malloc(n * sizeof *stack);       @@ Indexes still waiting for a bigger value: up to n.
  int top = 0;
  for (int i = 0; i < n; i++) {                 @@ [n] One pass over nums.
    out[i] = -1;
    while (top > 0 && nums[stack[top - 1]] < nums[i]) {  @@ Each index is popped at most once: n pops in total, not n per pass.
      out[stack[--top]] = nums[i];
    }
    stack[top++] = i;                           @@ ]
  }
  free(stack);
  return out;
}`,
  },
  fn: "nextGreater",
  tests: [{ args: [[2, 1, 3]], expected: [3, 3, -1] }, { args: [[5, 4, 3]], expected: [-1, -1, -1] }, { args: [[1, 2, 3]], expected: [2, 3, -1] }, { args: [[]], expected: [] }],
  gen: (n, rand) => [Array.from({ length: n }, () => rand(1000))],
  sizes: [1000, 2000, 4000, 8000, 16000],
};
