---
title: "Sum a column from a CSV file"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 10
order: 3
topics:
  - "files"
  - "split"
  - "csv"
mock: true
starter: |
  def total_revenue(path):
      pass
solution: |
  def total_revenue(path):
      total = 0
      with open(path) as f:
          f.readline()  # skip the header
          for line in f:
              parts = line.strip().split(",")
              if len(parts) < 3:
                  continue
              total += int(parts[1]) * float(parts[2])
      return total
setup: |
  with open("/tmp/sales.csv", "w") as f:
      f.write("item,qty,price\npen,3,2.5\nbook,1,40\nbag,2,15\n")
  with open("/tmp/empty.csv", "w") as f:
      f.write("item,qty,price\n")
tests:
  - call: "total_revenue(\"/tmp/sales.csv\")"
    expect: "77.5"
  - call: "total_revenue(\"/tmp/empty.csv\")"
    expect: "0"
hints:
  - "Skip the header with one `f.readline()` before the loop."
  - "`line.strip().split(\",\")` turns a line into a list of strings; convert with `int` and `float`."
explanation: |
  Open with `with` so the file is closed for you, skip the header, then split each line on commas and convert the fields. `strip()` removes the newline at the end of each line. 2022 Moed B asked a very similar "sum a field from every line of a file" question.
---

A CSV file has a header line, then one sale per line: `item,qty,price`. Return the total revenue (sum of `qty * price` over all lines).

```text
item,qty,price
pen,3,2.5
book,1,40
bag,2,15
```

For that file the answer is `77.5`. The tests create the files for you at `/tmp/sales.csv` and `/tmp/empty.csv`.
