---
title: "sum_of_lasts (CSV file)"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 34
topics:
  - "files"
  - "split"
  - "negative index"
source: "2022 Moed B, Part 2 (b) (8 pts)"
paper: "pp-03-code-reading-first-unique-character-csv-sum-2022-moed-b"
mock: true
starter: |
  def sum_of_lasts(path):
      pass
solution: |
  def sum_of_lasts(path):
      total = 0
      with open(path) as f:
          for line in f:
              cells = line.strip().split(",")
              total += int(cells[-1])
      return total
setup: |
  with open("/tmp/lasts.csv", "w") as f:
      f.write("1,2,3,4\n2,3,4\n5,5,5,5,5\n1,1,1,1,1")
  with open("/tmp/one.csv", "w") as f:
      f.write("7,8,9\n")
tests:
  - call: "sum_of_lasts(\"/tmp/lasts.csv\")"
    expect: "14"
  - call: "sum_of_lasts(\"/tmp/one.csv\")"
    expect: "9"
hints:
  - "`line.split(\",\")[-1]` is the last cell; `int` ignores the newline at its end."
explanation: |
  File to lines, line to cells, last cell to `int`, add up. `with open(...)` closes the file for you.
---

Implement `sum_of_lasts(path)`: the file at `path` holds only numbers separated by commas. Return the sum of the **last** number on each line.

```text
1,2,3,4
2,3,4
5,5,5,5,5
1,1,1,1,1
```

For this file the answer is `4 + 4 + 5 + 1 = 14`. The tests create it at `/tmp/lasts.csv`.
