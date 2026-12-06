---
title: "Code understanding: does the list change?"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 32
topics:
  - "slicing"
  - "copies"
  - "scope"
source: "2022 Moed B, Part 1 (c) (5 pts)"
paper: "pp-03-code-reading-first-unique-character-csv-sum-2022-moed-b"
mock: true
code: |
  def function(L2):
      L3 = L2[:]
      L3[1] = 100
      return L3

  L3 = [1,2,3,4]
  L4 = function(L3)
  print(L3)
  print(L4)
output: |-
  [1, 2, 3, 4]
  [1, 100, 3, 4]
hints:
  - "A slice like `L2[:]` builds a **new** list."
explanation: |
  `L2[:]` copies the list, so changing the copy inside the function leaves the caller's `L3` alone. The function returns the changed copy, which becomes `L4`. Without the slice (`L3 = L2`) both names would share one list and the original would change.
---

The paper asked for `print(L3)`; this version also prints `L4`. Predict both lines.
