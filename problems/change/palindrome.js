export default {
  id: "palindrome",
  title: "Palindrome check",
  difficulty: "easy",
  fn: "isPalindrome",
  task: "Return true if the string reads the same forwards and backwards.",
  n: "n is the length of s.",
  from: { time: "n", space: "n" },
  target: { space: "1" },
  start: `function isPalindrome(s) {
  const reversed = s.split("").reverse().join("");
  return s === reversed;
}`,
  reference: `function isPalindrome(s) {
  let i = 0;                                  @@ Two indexes instead of a reversed copy: O(1) space.
  let j = s.length - 1;
  while (i < j) {                             @@ [n/2] Compare from both ends toward the middle.
    if (s[i] !== s[j]) return false;          @@ s[i] reads one character without copying.
    i++;
    j--;                                      @@ ]
  }
  return true;                                @@ O(n) time, O(1) space.
}`,
  explanation: "split, reverse and join each build a new n-sized value. Comparing the two ends directly needs no copy at all.",
  tests: [
    { args: ["racecar"], expected: true },
    { args: ["abba"], expected: true },
    { args: ["abc"], expected: false },
    { args: [""], expected: true },
    { args: ["ab"], expected: false },
  ],
  sizes: [1000, 2000, 4000, 8000, 16000, 32000],
  gen: (n) => {
    const half = "ab".repeat(Math.ceil(n / 4)).slice(0, n >> 1);
    return [half + half.split("").reverse().join("")];
  },
};
