---
title: "Binary search"
subject: computational-thinking-python
kind: "fill"
level: "core"
lecture: 8
order: 2
topics:
  - "binary search"
  - "while"
mock: true
starter: |
  def binary_search(lst, target):
      low, high = 0, len(lst) - 1
      while low ___ high:
          mid = (low + high) ___ 2
          if lst[mid] == target:
              return ___
          elif lst[mid] < target:
              low = ___
          else:
              high = ___
      return -1
solution: |
  def binary_search(lst, target):
      low, high = 0, len(lst) - 1
      while low <= high:
          mid = (low + high) // 2
          if lst[mid] == target:
              return mid
          elif lst[mid] < target:
              low = mid + 1
          else:
              high = mid - 1
      return -1
tests:
  - call: "binary_search([1, 3, 5, 7, 9, 11], 7)"
    expect: "3"
  - call: "binary_search([1, 3, 5, 7, 9, 11], 1)"
    expect: "0"
  - call: "binary_search([1, 3, 5, 7, 9, 11], 11)"
    expect: "5"
  - call: "binary_search([1, 3, 5, 7, 9, 11], 4)"
    expect: "-1"
  - call: "binary_search([], 4)"
    expect: "-1"
  - call: "binary_search([8], 8)"
    expect: "0"
hints:
  - "The loop runs while there's still a range to search, including a range of one item."
  - "`mid` must be a whole number."
  - "If `lst[mid]` is too small, the target can only be to the **right** of `mid`, so skip `mid` itself."
explanation: |
  `while low <= high` (with `<`, a one-item range would never be checked). `//` keeps `mid` an integer. After comparing, move past `mid` with `mid + 1` or `mid - 1`; using `mid` itself can loop forever. Binary search traces appear in two past papers.
---

Complete binary search on a **sorted** list: return the index of `target`, or `-1` if it isn't there. This is the Part C "complete the code" format: five blanks.
