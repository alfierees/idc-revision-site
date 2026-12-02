---
title: "Trace a bubble sort"
subject: computational-thinking-python
kind: "predict"
level: "exam"
lecture: 8
order: 4
topics:
  - "bubble sort"
  - "tracing"
mock: true
code: |
  lst = [4, 1, 3, 2]
  for p in range(len(lst) - 1):
      swaps = 0
      for i in range(len(lst) - 1 - p):
          if lst[i] > lst[i + 1]:
              lst[i], lst[i + 1] = lst[i + 1], lst[i]
              swaps += 1
      print(p, lst, swaps)
output: |-
  0 [1, 3, 2, 4] 3
  1 [1, 2, 3, 4] 1
  2 [1, 2, 3, 4] 0
hints:
  - "After each pass, the largest remaining number has bubbled to the end."
  - "Each pass compares one fewer pair (`len(lst) - 1 - p`)."
explanation: |
  Pass 0 compares (4,1) swap, (4,3) swap, (4,2) swap: `[1, 3, 2, 4]` with 3 swaps. Pass 1 compares (1,3) no, (3,2) swap: 1 swap. Pass 2 compares (1,2) no swap. 2023 Moed A asked for exactly this kind of trace, including the swaps per pass.
---

Trace the bubble sort and predict the three lines it prints: the pass number, the list after the pass, and how many swaps that pass made. Use a trace table on paper, then check.
