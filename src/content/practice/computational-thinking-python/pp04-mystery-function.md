---
title: "Mystery function trace"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 44
topics:
  - "binary search"
  - "tracing"
source: "2023 practice exam, Q3 (15 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
code: |
  def mystery_function(input_list, value):
      lo = 0
      hi = len(input_list)
      while lo < hi:
          mid = (lo + hi) // 2
          if input_list[mid] < value:
              lo = mid + 1
          elif input_list[mid] > value:
              hi = mid
          elif mid > 0 and input_list[mid - 1] == value:
              hi = mid
          else:
              return mid
      return -1

  print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 2))
  print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 5))
  print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 6))
output: |-
  1
  6
  -1
hints:
  - "When `input_list[mid] == value` but the item before it is also `value`, the search keeps going **left**."
explanation: |
  It's a binary search that returns the index of the **first** occurrence of `value` (or -1): on a match it only stops if the previous item is different. For 2 that's index 1, for 5 it's index 6, and 6 isn't in the list.
---

The paper's mystery function, with two extra calls. Predict all three lines, then say in one sentence what the function does.
