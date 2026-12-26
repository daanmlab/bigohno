export default {
  id: "anagram-sort",
  title: "Anagram by sorting",
  difficulty: "medium",
  n: "n is the length of a and b.",
  time: "nlogn",
  space: "n",
  summary: "The compare is O(n), but each string is split into n characters and sorted first: O(n log n) time and O(n) space.",
  langSummary: { python: "The compare is O(n), but sorted builds a list of n characters and sorts it first: O(n log n) time and O(n) space.", c: "The compare is O(n), but each string is copied and sorted with qsort first: O(n log n) time and O(n) space." },
  code: {
    js: `function isAnagram(a, b) {
  const sa = a.split("").sort().join("");     @@ split copies n characters (O(n) space); sort is O(n log n).
  const sb = b.split("").sort().join("");     @@ The same for b.
  return sa === sb;                           @@ The compare is O(n). The sorts set the total: O(n log n).
}`,
    python: `def is_anagram(a, b):
    return sorted(a) == sorted(b)             @@ sorted copies n characters (O(n) space) and sorts them: O(n log n). The compare is O(n).`,
    c: `static int cmp(const void *x, const void *y) {
  return *(const char *)x - *(const char *)y;
}

bool is_anagram(const char *a, const char *b, int n) {
  char *sa = malloc(n), *sb = malloc(n);      @@ Two copies of n characters: O(n) space.
  memcpy(sa, a, n);
  memcpy(sb, b, n);
  qsort(sa, n, 1, cmp);                       @@ Each sort is O(n log n).
  qsort(sb, n, 1, cmp);
  bool same = memcmp(sa, sb, n) == 0;         @@ The compare is O(n). The sorts set the total: O(n log n).
  free(sa);
  free(sb);
  return same;
}`,
  },
  fn: "isAnagram",
  tests: [{ args: ["listen", "silent"], expected: true }, { args: ["ab", "aa"], expected: false }, { args: ["", ""], expected: true }],
  gen: (n, rand) => { const s = Array.from({ length: n }, () => String.fromCharCode(97 + rand(26))); return [s.join(""), s.reverse().join("")]; },
  sizes: [1024, 2048, 4096, 8192, 16384],
};
