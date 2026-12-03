---
title: "Squares of the even numbers"
subject: computational-thinking-python
kind: "fill"
level: "warm-up"
lecture: 5
order: 1
topics:
  - "list comprehension"
starter: |
  nums = [3, 4, 7, 10, 12, 15]
  squares = [___ for n in nums if ___]
  print(squares)
solution: |
  nums = [3, 4, 7, 10, 12, 15]
  squares = [n ** 2 for n in nums if n % 2 == 0]
  print(squares)
tests:
  - stdin: []
    stdout: |
      [16, 100, 144]
hints:
  - "The shape is `[expression for item in list if condition]`."
explanation: |
  `[n ** 2 for n in nums if n % 2 == 0]`: the `if` filters, the expression at the front transforms what's left.
---

Complete the list comprehension so it builds the squares of only the **even** numbers: `[16, 100, 144]`.
