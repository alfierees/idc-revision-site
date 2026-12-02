---
title: "Tuples can't change"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 5
order: 4
topics:
  - "tuples"
  - "immutability"
code: |
  t = (1, 2, 3)
  print(t[1:], len(t), 2 in t)
  single = (5,)
  not_tuple = (5)
  print(type(single).__name__, type(not_tuple).__name__)
  t[0] = 10
  print("changed")
output: |-
  (2, 3) 3 True
  tuple int
  TypeError: 'tuple' object does not support item assignment
hints:
  - "A one-item tuple needs a trailing comma."
  - "Tuples are immutable."
explanation: |
  Slicing a tuple gives a tuple. `(5,)` is a tuple but `(5)` is just `5` in brackets. Assigning to `t[0]` crashes with a `TypeError` because tuples can't be changed, so `changed` is never printed.
---

Predict the output. If the program crashes, write the error's last line (e.g. `NameError: ...`) as the final line of your answer.
