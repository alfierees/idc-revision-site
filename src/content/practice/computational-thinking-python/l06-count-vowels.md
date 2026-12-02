---
title: "count_vowels(s)"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 6
order: 5
topics:
  - "functions"
  - "strings"
  - "in"
starter: |
  def count_vowels(s):
      pass
solution: |
  def count_vowels(s):
      count = 0
      for ch in s.lower():
          if ch in "aeiou":
              count += 1
      return count
tests:
  - call: "count_vowels(\"banana\")"
    expect: "3"
  - call: "count_vowels(\"SKY\")"
    expect: "0"
  - call: "count_vowels(\"Education\")"
    expect: "5"
  - call: "count_vowels(\"\")"
    expect: "0"
hints:
  - "`ch in \"aeiou\"` tests whether a character is a vowel."
  - "Convert to lower case first so `E` counts too."
explanation: |
  Loop over the characters, count the ones that are `in "aeiou"`. Lower-casing once at the start handles capitals. (One-line version: `sum(1 for ch in s.lower() if ch in "aeiou")`.)
---

Return how many vowels (`a e i o u`, upper or lower case) the string `s` contains.
