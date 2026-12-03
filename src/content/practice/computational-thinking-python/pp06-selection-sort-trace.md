---
title: "Trace a selection sort"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 64
topics:
  - "selection sort"
  - "tracing"
source: "2023 Moed B, Q4 (15 pts)"
paper: "pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b"
mock: true
code: |
  def unknown_func(lst):
      for i in range(len(lst) - 1):
          minIndex = i
          for j in range(i + 1, len(lst)):
              if lst[j] < lst[minIndex]:
                  minIndex = j
          if minIndex != i:
              temp = lst[i]
              lst[i] = lst[minIndex]
              lst[minIndex] = temp
          print(i, minIndex, lst)

  lst = [78, 4, 16, 7, 1, 55]
  unknown_func(lst)
output: |-
  0 4 [1, 4, 16, 7, 78, 55]
  1 1 [1, 4, 16, 7, 78, 55]
  2 3 [1, 4, 7, 16, 78, 55]
  3 3 [1, 4, 7, 16, 78, 55]
  4 5 [1, 4, 7, 16, 55, 78]
hints:
  - "Each pass finds the position of the smallest item from `i` onwards, then swaps it into position `i` (only if it isn't already there)."
explanation: |
  Pass 0 finds 1 at index 4 and swaps it to the front. Pass 1: 4 is already in place. Pass 2: 7 at index 3 swaps with 16. Pass 3: 16 is in place. Pass 4: 55 at index 5 swaps with 78. That's the trace table the paper asks for.
---

The paper's selection sort, with a `print` added at the end of each outer pass showing `i`, `minIndex` and the list. Predict the five lines: this is your trace table.
