// The problem list. To add a problem, drop a file into guess/ or change/ and list it here.
// See README.md for the file format.
export const guess = [
  "first-and-last",
  "sum-array",
  "two-loops-in-a-row",
  "reversed-copy",
  "binary-search",
  "doubling-loop",
  "has-duplicate-nested",
  "triangle-loop",
  "nested-doubling",
  "is-prime",
  "all-pair-sums",
  "triple-loop",
  "merge-sort",
  "naive-fibonacci",
  "memo-fibonacci",
  "hidden-includes",
  "slice-recursion",
  "halving-work",
  "subsets",
];

export const change = [
  "has-duplicate",
  "two-sum",
  "reverse-in-place",
  "palindrome",
  "max-subarray",
  "unique-values",
  "intersection",
  "fibonacci",
  "range-sums",
];

// The ladder for the default drill: rung 1 (easiest) to rung 7 (hardest).
// The first visit opens on the first rung-7 problem as a one-time opener, then starts at rung 1.
// In the ladder a right answer moves up one rung and a miss moves down one, never below rung 1.
export const ladder = [
  ["first-and-last", "sum-array", "two-loops-in-a-row"],
  ["reversed-copy", "doubling-loop", "binary-search"],
  ["has-duplicate-nested", "triangle-loop", "nested-doubling"],
  ["is-prime", "all-pair-sums", "memo-fibonacci"],
  ["merge-sort", "triple-loop", "naive-fibonacci"],
  ["hidden-includes", "halving-work"],
  ["slice-recursion", "subsets"],
];
