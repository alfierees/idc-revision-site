---
title: "What does print show?"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 1
order: 1
topics:
  - "print"
  - "arithmetic"
code: |
  print("Total:", 3 + 4)
  print("3 + 4")
  print(10 / 4, 10 // 4)
  print("ab" * 3)
output: |-
  Total: 7
  3 + 4
  2.5 2
  ababab
hints:
  - "Anything in quotes is printed as it is: `\"3 + 4\"` is text, not a sum."
  - "`/` always gives a float (`2.5`); `//` throws away the fractional part."
explanation: |
  `print` separates its arguments with a space. `"3 + 4"` is a string, so it's printed letter for letter. `10 / 4` is true division and always gives a float; `10 // 4` is floor division. `"ab" * 3` repeats the string.
---

Read the code and predict **exactly** what it prints, line by line. Then check.

Watch for: what's inside quotes versus what Python calculates, the two kinds of division, and what `*` does to text.
