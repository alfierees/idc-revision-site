---
title: "Digits either side of the point"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 12
topics:
  - "str"
  - "split"
source: "Undated practice exam, Q2a (15 pts)"
paper: "pp-01-digit-count-sort-float-digits-binary-search-trace-practice-exam-undated"
mock: true
starter: |
  def left_right_digit_difference(n):
      pass
solution: |
  def left_right_digit_difference(n):
      left_part, right_part = str(n).split(".")
      return len(left_part) - len(right_part)
tests:
  - call: "left_right_digit_difference(6345.0781)"
    expect: "0"
  - call: "left_right_digit_difference(100.3)"
    expect: "2"
  - call: "left_right_digit_difference(12.4567)"
    expect: "-2"
  - call: "left_right_digit_difference(0.25)"
    expect: "-1"
hints:
  - "`str(n).split(\".\")` gives the two sides as strings."
explanation: |
  Turning the number into text makes counting digits easy: split at the point and subtract the two lengths.
---

Write `left_right_digit_difference(n)`: `n` is a positive real number with a decimal point. Return the number of digits **left** of the point minus the number of digits **right** of it.

`6345.0781` gives `0`, `100.3` gives `2`, `12.4567` gives `-2`.
