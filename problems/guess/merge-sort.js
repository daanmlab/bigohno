export default {
  id: "merge-sort",
  title: "Merge sort",
  difficulty: "medium",
  n: "n is the length of items.",
  time: "nlogn",
  space: "n",
  summary: "The array is halved log₂ n times, and each level of halves does n work in merge. The merged copies need O(n) extra memory.",
  code: {
    js: `function mergeSort(items) {
  if (items.length <= 1) return items;        @@ Base case: one element is sorted.
  const mid = items.length >> 1;
  const left = mergeSort(items.slice(0, mid));  @@ Recurse on half. The split depth is log₂ n.
  const right = mergeSort(items.slice(mid));    @@ slice copies: each level copies n elements in total.
  return merge(left, right);                  @@ Each level merges n elements: n work × log n levels.
}

function merge(a, b) {
  const out = [];                             @@ A new array of size |a| + |b|: this is the O(n) space.
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {      @@ [|a|+|b|] Each pass places one element.
    out.push(a[i] <= b[j] ? a[i++] : b[j++]); @@ ]
  }
  while (i < a.length) out.push(a[i++]);      @@ Leftovers: still part of the |a| + |b| total.
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
    python: `def merge_sort(items):
    if len(items) <= 1:                       @@ Base case: one element is sorted.
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid])            @@ Recurse on half. The split depth is log₂ n.
    right = merge_sort(items[mid:])           @@ Slicing copies: each level copies n elements in total.
    return merge(left, right)                 @@ Each level merges n elements: n work × log n levels.

def merge(a, b):
    out = []                                  @@ A new list of size |a| + |b|: this is the O(n) space.
    i = j = 0
    while i < len(a) and j < len(b):          @@ [|a|+|b|] Each pass places one element.
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1          @@ ]
    out.extend(a[i:])                         @@ Leftovers: still part of the |a| + |b| total.
    out.extend(b[j:])
    return out`,
  },
};
