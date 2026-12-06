---
title: "Did everyone pass?"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 5
order: 5
topics:
  - "any"
  - "all"
  - "comprehension"
starter: |+
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]
  # Print whether ALL grades are passes (>= 56) and whether ANY grade is 100.
solution: |
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]

  print("All passed:", all(g >= 56 for g in nums))
  print("Someone got 100:", any(g == 100 for g in nums))
tests:
  - stdin: ["60 70 100"]
    contains: ["All passed: True", "Someone got 100: True"]
  - stdin: ["55 90"]
    contains: ["All passed: False", "Someone got 100: False"]
  - stdin: ["56"]
    contains: ["All passed: True", "Someone got 100: False"]
hints:
  - "`all(...)` and `any(...)` take a list (or a comprehension) of booleans."
explanation: |
  `all(g >= 56 for g in nums)` is `True` only if every comparison is `True`; `any` needs just one. Both stop early as soon as the answer is known.
---

For a list of grades, print whether **all** of them are passes (56 or more) and whether **any** grade is exactly 100.

```text
Numbers, separated by spaces: 60 70 100
All passed: True
Someone got 100: True
```
