---
title: "first_unique_char"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 33
topics:
  - "strings"
  - "slicing"
  - "in"
source: "2022 Moed B, Part 2 (a) (12 pts)"
paper: "pp-03-code-reading-first-unique-character-csv-sum-2022-moed-b"
mock: true
starter: |
  def first_unique_char(s):
      pass


  print(first_unique_char("ABCDCABE"))
  print(first_unique_char("ADAEBBCBCDDE"))
solution: |
  def first_unique_char(s):
      for i in range(len(s)):
          if s[i] not in s[:i] + s[i + 1:]:
              return s[i]
      return None


  print(first_unique_char("ABCDCABE"))
  print(first_unique_char("ADAEBBCBCDDE"))
tests:
  - call: "first_unique_char(\"ABCDCABE\")"
    expect: "'D'"
  - call: "first_unique_char(\"ADAEBBCBCDDE\")"
    expect: "None"
  - call: "first_unique_char(\"x\")"
    expect: "'x'"
  - call: "first_unique_char(\"\")"
    expect: "None"
  - call: "first_unique_char(\"aabbc\")"
    expect: "'c'"
hints:
  - "`s[:i] + s[i+1:]` is the string with position `i` removed."
  - "Return `None` only after checking every character."
explanation: |
  For each position, check whether the character occurs anywhere else (the string with that position cut out). The first one that doesn't is the answer; if the loop ends, return `None`. A frequency dictionary is the faster alternative.
---

Implement `first_unique_char(s)`: return the **first** character of `s` that appears only once in it, or `None` if there isn't one.

`"ABCDCABE"` gives `'D'`; `"ADAEBBCBCDDE"` gives `None`.
