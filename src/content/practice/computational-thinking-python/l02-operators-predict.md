---
title: "Division, remainder, power"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 2
order: 1
topics:
  - "arithmetic"
  - "precedence"
code: |
  print(17 // 5, 17 % 5)
  print(2 ** 3 ** 2)
  print(-7 // 2)
  print(1 + 2 * 3 ** 2)
  print(round(2.675, 2), int(3.99))
output: |-
  3 2
  512
  -4
  19
  2.67 3
hints:
  - "`**` groups from the right: `2 ** 3 ** 2` is `2 ** 9`."
  - "`//` rounds **down** (towards minus infinity), not towards zero."
  - "2.675 can't be stored exactly as a float; it's really 2.67499999..."
explanation: |
  `17 // 5` is 3 and `17 % 5` is 2. Powers are right-associative, so `2 ** 3 ** 2 = 2 ** 9 = 512`. `-7 // 2` is `-3.5` floored to `-4`. Precedence: `**` before `*` before `+`, so `1 + 2 * 9 = 19`. `round(2.675, 2)` gives `2.67` because of float representation, and `int()` truncates `3.99` to `3`.
---

Predict each line. Three of them catch people out in exams: the power line, the negative floor division, and the rounding.
