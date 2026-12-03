---
title: "append, sort and None"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 4
order: 1
topics:
  - "lists"
  - "mutability"
  - "sort vs sorted"
code: |
  a = [3, 1, 2]
  b = a
  b.append(5)
  print(a)
  c = a.sort()
  print(a, c)
  d = sorted([9, 7, 8])
  print(d, a.pop(), a)
output: |-
  [3, 1, 2, 5]
  [1, 2, 3, 5] None
  [7, 8, 9] 5 [1, 2, 3]
hints:
  - "`b = a` doesn't copy the list: both names point at the same list."
  - "`.sort()` sorts in place and returns `None`; `sorted()` returns a new list."
explanation: |
  `b = a` makes `b` another name for the same list, so appending through `b` changes `a`. `a.sort()` sorts `a` itself and returns `None`, so `c` is `None`. In the last line the arguments are evaluated left to right: `d`, then `a.pop()` removes and returns `5`, and then `a` is printed after the pop.
---

Predict the output. Two classic traps live here: two names for one list, and what `.sort()` returns.
