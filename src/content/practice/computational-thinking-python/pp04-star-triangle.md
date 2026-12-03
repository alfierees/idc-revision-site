---
title: "Star triangle trace"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 45
topics:
  - "nested loops"
  - "range"
  - "print end"
source: "2023 practice exam, Q4 (15 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
code: |
  for i in range(1, 5):
      for j in range(i, 4):
          print(' ', end='')
      for k in range(2*i-1):
          print('*', end='')
      print('')
output: |2-
     *
    ***
   *****
  *******
hints:
  - "Row `i` prints `4 - i` spaces, then `2*i - 1` stars."
explanation: |
  `range(i, 4)` runs `4 - i` times, so the spaces shrink 3, 2, 1, 0, while the stars grow 1, 3, 5, 7. `print('')` ends each row.
---

Predict the console output. Count the spaces at the start of each line carefully.
