---
title: "Most common 3-letter substring"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 24
topics:
  - "dict"
  - "frequency counter"
  - "slicing"
source: "2022 Moed A, Part Two (c) (15 pts)"
paper: "pp-02-scope-error-digit-sums-list-palindrome-substring-count-2022-moed-a"
mock: true
starter: |
  def count_most_three_substring(s):
      pass


  print(count_most_three_substring("abcabcaaa"))
  print(count_most_three_substring("aaaaabbb"))
solution: |
  def count_most_three_substring(s):
      counts = {}
      for i in range(len(s) - 2):
          sub = s[i:i + 3]
          counts[sub] = counts.get(sub, 0) + 1
      best = None
      for sub in counts:
          if best is None or counts[sub] > counts[best]:
              best = sub
      return best


  print(count_most_three_substring("abcabcaaa"))
  print(count_most_three_substring("aaaaabbb"))
tests:
  - call: "count_most_three_substring(\"abcabcaaa\")"
    expect: "'abc'"
  - call: "count_most_three_substring(\"aaaaabbb\")"
    expect: "'aaa'"
  - name: "overlapping occurrences count"
    call: "count_most_three_substring(\"xyzaaaaaxyz\")"
    expect: "'aaa'"
  - name: "any of the tied substrings is fine"
    check: |
      r = count_most_three_substring("abcdef")
      assert r in ("abc", "bcd", "cde", "def"), f"{r!r} isn't a 3-letter substring of 'abcdef'"
hints:
  - "Every substring of length 3 starts at an index `i` from 0 to `len(s) - 3`: `s[i:i+3]`."
  - "Count them in a dictionary, then find the key with the biggest count."
explanation: |
  Slide a window of length 3 across the string and count each window in a dictionary, then pick the key with the highest count. Careful: `s.count("aaa")` does **not** count overlapping matches, so the counting-dictionary approach is the safe one.
---

Implement `count_most_three_substring(s)`: return the substring of length 3 that appears the most times in `s`. If several tie, return any of them. (In `"abcd"` there are two substrings of length 3: `abc` and `bcd`.)

`"abcabcaaa"` gives `'abc'` and `"aaaaabbb"` gives `'aaa'` (it appears 3 times, overlapping).
