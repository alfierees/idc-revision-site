---
title: "zip and enumerate"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 5
order: 2
topics:
  - "zip"
  - "enumerate"
  - "tuples"
code: |
  names = ["Avi", "Bat", "Gil"]
  scores = [80, 95]
  for i, name in enumerate(names, start=1):
      print(i, name)
  print(list(zip(names, scores)))
  a, b = 1, 2
  a, b = b, a + b
  print(a, b)
output: |-
  1 Avi
  2 Bat
  3 Gil
  [('Avi', 80), ('Bat', 95)]
  2 3
hints:
  - "`zip` stops at the shorter list."
  - "In `a, b = b, a + b` the whole right side is worked out **before** anything is assigned."
explanation: |
  `enumerate(..., start=1)` numbers from 1. `zip` pairs items up as tuples and stops when the shortest list runs out, so `Gil` has no partner. Parallel assignment evaluates `b, a + b` as `(2, 3)` first, then assigns both.
---

Predict the output. Note that the two lists passed to `zip` have different lengths.
