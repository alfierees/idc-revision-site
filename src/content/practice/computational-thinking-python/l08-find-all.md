---
title: "Linear search for every match"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 8
order: 1
topics:
  - "linear search"
  - "range"
  - "lists"
starter: |
  def find_all(lst, target):
      pass
solution: |
  def find_all(lst, target):
      positions = []
      for i in range(len(lst)):
          if lst[i] == target:
              positions.append(i)
      return positions
tests:
  - call: "find_all([4, 2, 4, 9, 4], 4)"
    expect: "[0, 2, 4]"
  - call: "find_all([1, 2, 3], 7)"
    expect: "[]"
  - call: "find_all(list(\"banana\"), \"a\")"
    expect: "[1, 3, 5]"
hints:
  - "You need the index, so loop over `range(len(lst))` (or use `enumerate`)."
explanation: |
  A linear search that doesn't stop at the first match. It always looks at every item, so it takes time proportional to the length of the list.
---

Return a list of **every index** where `target` appears in `lst` (an empty list if it never does). This is the lecture's "linear search for all occurrences" exercise.
