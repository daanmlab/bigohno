export default {
  id: "insertion-sort",
  title: "Insertion sort",
  difficulty: "medium",
  n: "n is the length of nums; take the worst case.",
  time: "n2",
  space: "1",
  summary: "On reversed input each new value shifts past every value before it: 1 + 2 + … + n = O(n²). It sorts in place: O(1) extra space.",
  code: {
    js: `function insertionSort(nums) {
  for (let i = 1; i < nums.length; i++) {     @@ [n] Each value in turn.
    const x = nums[i];
    let j = i - 1;
    while (j >= 0 && nums[j] > x) {           @@ [i] Shifts bigger values right: up to i of them.
      nums[j + 1] = nums[j];
      j--;                                    @@ ]
    }
    nums[j + 1] = x;                          @@ ]
  }
  return nums;                                @@ In place: O(1) extra space. Worst case 1 + 2 + … + n = O(n²).
}`,
    python: `def insertion_sort(nums):
    for i in range(1, len(nums)):             @@ [n] Each value in turn.
        x = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > x:         @@ [i] Shifts bigger values right: up to i of them.
            nums[j + 1] = nums[j]
            j -= 1                            @@ ]
        nums[j + 1] = x                       @@ ]
    return nums                               @@ In place: O(1) extra space. Worst case 1 + 2 + … + n = O(n²).`,
    c: `void insertion_sort(int *nums, int n) {
  for (int i = 1; i < n; i++) {               @@ [n] Each value in turn.
    int x = nums[i];
    int j = i - 1;
    while (j >= 0 && nums[j] > x) {           @@ [i] Shifts bigger values right: up to i of them.
      nums[j + 1] = nums[j];
      j--;                                    @@ ]
    }
    nums[j + 1] = x;                          @@ ]
  }
}                                             @@ In place: O(1) extra space. Worst case 1 + 2 + … + n = O(n²).`,
  },
  fn: "insertionSort",
  tests: [{ args: [[3, 1, 2]], expected: [1, 2, 3] }, { args: [[]], expected: [] }, { args: [[5, 4, 3, 2, 1]], expected: [1, 2, 3, 4, 5] }],
  gen: (n) => [Array.from({ length: n }, (_, i) => n - i)],
  sizes: [250, 500, 1000, 2000],
};
