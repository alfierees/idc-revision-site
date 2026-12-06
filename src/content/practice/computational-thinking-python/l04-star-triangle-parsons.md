---
title: "Star triangle (nested loops)"
subject: computational-thinking-python
kind: "parsons"
level: "core"
lecture: 4
order: 4
topics:
  - "nested loops"
  - "range"
  - "print end"
solution: |
  n = 4
  for row in range(1, n + 1):
      for col in range(row):
          print("*", end="")
      print()
distractors:
  - "    for col in range(n):"
tests:
  - name: "prints the triangle"
    stdout: |
      *
      **
      ***
      ****
hints:
  - "The outer loop picks the row; the inner loop prints that row's stars."
  - "Row 1 has 1 star, row 2 has 2 stars: the inner loop's range depends on `row`."
explanation: |
  The outer loop runs once per row. The inner loop prints `row` stars with `end=""` so they stay on one line, and the bare `print()` after it ends the line. Nested-loop pattern questions appear in three past papers.
---

Put the lines in order to print this triangle for `n = 4`:

```text
*
**
***
****
```

The indentation is already on each line. One line doesn't belong.
