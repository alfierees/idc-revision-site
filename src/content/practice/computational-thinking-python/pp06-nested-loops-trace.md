---
title: "Trace nested loops and prints"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 63
topics:
  - "nested loops"
  - "int()"
  - "string repetition"
source: "2023 Moed B, Q3 (15 pts)"
paper: "pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b"
mock: true
code: |
  lst1 = [2, 1, 4]
  lst2 = [1, 0.5]
  res = []
  for i in lst1:
      for j in lst2:
          res.append(int(i*j))
  print(res)
  for k in res:
      if k % 2 == 0:
          print('$' * k, end='')
      else:
          print('*' * k, end='')
      print()
output: |-
  [2, 1, 1, 0, 4, 2]
  $$
  *
  *

  $$$$
  $$
hints:
  - "`int()` truncates: `int(0.5)` is 0."
  - "`'$' * 0` is the empty string, but `print()` still ends the line."
explanation: |
  Six products, truncated to ints: `[2, 1, 1, 0, 4, 2]`. Then each `k` prints `k` dollars (even) or stars (odd). For `k = 0`, nothing is printed except the newline, which is the blank line.
---

Predict the output, including any empty lines.
