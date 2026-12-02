---
title: "Indexing and slicing"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 2
order: 4
topics:
  - "strings"
  - "slicing"
code: |
  s = "Computational"
  print(s[0], s[-1], len(s))
  print(s[2:5])
  print(s[:4] + s[-3:])
  print(s[::3])
  print(s[::-1][:4])
output: |-
  C l 13
  mpu
  Compnal
  Cpaol
  lano
hints:
  - "A slice `s[a:b]` includes index `a` but stops **before** `b`."
  - "`s[::3]` takes every third letter starting at index 0."
explanation: |
  Number the letters: `C0 o1 m2 p3 u4 t5 a6 t7 i8 o9 n10 a11 l12`. `s[2:5]` is indices 2, 3, 4: `mpu`. `s[:4]` is `Comp` and `s[-3:]` is `nal`, so together `Compnal`. `s[::3]` takes indices 0, 3, 6, 9, 12: `Cpaol`. `s[::-1]` reverses the string to `lanoitatupmoC`, and `[:4]` keeps the first four letters, `lano`.
---

Predict the output. Write out the indices under the letters if it helps: `C=0, o=1, m=2, ...`
