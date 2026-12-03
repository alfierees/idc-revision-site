---
title: "Trace a descending bubble sort"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 53
topics:
  - "bubble sort"
  - "tracing"
source: "2023 Moed A, Q3 (15 pts)"
paper: "pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a"
mock: true
code: |
  def mystery_function_2(lst):
      for i in range(len(lst) - 1, 0, -1):
          for j in range(i):
              if lst[j] < lst[j + 1]:
                  temp = lst[j]
                  lst[j] = lst[j + 1]
                  lst[j + 1] = temp
          print(lst)
      return lst

  mystery_function_2([72, 39, 12, 18, 85, 10, 2, 18])
output: |-
  [72, 39, 18, 85, 12, 10, 18, 2]
  [72, 39, 85, 18, 12, 18, 10, 2]
  [72, 85, 39, 18, 18, 12, 10, 2]
  [85, 72, 39, 18, 18, 12, 10, 2]
  [85, 72, 39, 18, 18, 12, 10, 2]
  [85, 72, 39, 18, 18, 12, 10, 2]
  [85, 72, 39, 18, 18, 12, 10, 2]
hints:
  - "Swapping when the left item is **smaller** pushes small items to the right: it sorts in descending order."
  - "Each pass settles the smallest remaining item at position `i`."
explanation: |
  A descending bubble sort: each pass carries the smallest unsettled value to position `i`. The list is fully sorted after four passes, but this version has no early exit, so it prints the same list three more times. Step through it to see each swap.
---

Predict the seven lines this prints (one per pass of the outer loop). Note the comparison is `<`: which way does it sort?
