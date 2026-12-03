---
title: "break and continue"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 3
order: 4
topics:
  - "while"
  - "break"
  - "continue"
code: |
  i = 0
  while i < 10:
      i += 1
      if i % 3 == 0:
          continue
      if i == 8:
          break
      print(i, end=" ")
  print("done")
output: "1 2 4 5 7 done"
hints:
  - "`continue` jumps straight back to the condition; `break` leaves the loop completely."
  - "Where is `i` increased: before or after the checks?"
explanation: |
  `i` goes up **before** the checks, so the loop sees 1 to 8. Multiples of 3 (3 and 6) hit `continue` and aren't printed. At 8, `break` ends the loop before printing. Then `done` is printed after the spaces.
---

Predict the output. `end=" "` makes `print` finish with a space instead of a new line.
