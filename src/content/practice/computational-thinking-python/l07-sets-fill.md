---
title: "Set operations"
subject: computational-thinking-python
kind: "fill"
level: "warm-up"
lecture: 7
order: 5
topics:
  - "sets"
  - "&"
  - "|"
  - "-"
starter: |
  python = {"Avi", "Bat", "Gil", "Dana"}
  stats = {"Gil", "Dana", "Eli"}
  print(sorted(python ___ stats))   # in both courses
  print(sorted(python ___ stats))   # in at least one course
  print(sorted(python ___ stats))   # Python only
solution: |
  python = {"Avi", "Bat", "Gil", "Dana"}
  stats = {"Gil", "Dana", "Eli"}
  print(sorted(python & stats))   # in both courses
  print(sorted(python | stats))   # in at least one course
  print(sorted(python - stats))   # Python only
tests:
  - stdout: |
      ['Dana', 'Gil']
      ['Avi', 'Bat', 'Dana', 'Eli', 'Gil']
      ['Avi', 'Bat']
hints:
  - "Intersection, union, difference: `&`, `|`, `-`."
explanation: |
  `&` is intersection (in both), `|` is union (in either), `-` is difference (in the first but not the second). The method forms are `.intersection()`, `.union()` and `.difference()`.
---

Fill in the three set operators. (`sorted` is only there so the output order is predictable; sets have no order.)
