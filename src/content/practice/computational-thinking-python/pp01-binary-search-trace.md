---
title: "Binary search trace (as printed)"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 13
topics:
  - "binary search"
  - "tracing"
source: "Undated practice exam, Q3 (15 pts)"
paper: "pp-01-digit-count-sort-float-digits-binary-search-trace-practice-exam-undated"
mock: true
code: |
  def binary_search(a, val):
    low = 0
    high = len(a) - 1
    while low <= high:
      middle = (low + high) // 2
      if val == a[middle]:
        return middle # found
      elif val <= a[middle]:
        high = middle - 1
      else:
        low = middle + 1
      return -1 # not found

  myList = [1, 3, 5, 7, 8, 11, 20]
  print("Bin search returned:")
  print(binary_search(myList, 7))
  print(binary_search(myList, 8))
output: |-
  Bin search returned:
  3
  -1
hints:
  - "`return -1` is **inside** the `while` loop."
  - "For 7, the very first middle element is a hit."
explanation: |
  The first middle is index 3, which holds 7, so the paper's call returns 3. But `return -1` sits inside the loop, so any search that misses on the first try returns -1 immediately, even for 8, which is in the list. Dedenting `return -1` to the level of `while` fixes it.
---

The paper's Q3, with one extra line at the end. Predict the output. Look closely at where `return -1` is indented.
