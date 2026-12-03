---
title: "An average that never crashes"
subject: computational-thinking-python
kind: "fix"
level: "core"
lecture: 10
order: 4
topics:
  - "exceptions"
  - "ZeroDivisionError"
  - "ValueError"
starter: |
  def safe_average(values):
      total = 0
      for v in values:
          total += float(v)
      return total / len(values)
solution: |
  def safe_average(values):
      total = 0
      count = 0
      for v in values:
          try:
              total += float(v)
              count += 1
          except ValueError:
              pass
      if count == 0:
          return None
      return total / count
tests:
  - call: "safe_average([\"4\", \"6\"])"
    expect: "5.0"
  - call: "safe_average([\"4\", \"oops\", \"8\"])"
    expect: "6.0"
  - call: "safe_average([])"
    expect: "None"
  - call: "safe_average([\"x\", \"y\"])"
    expect: "None"
hints:
  - "Wrap the conversion in `try` / `except ValueError` and count only the values that converted."
  - "Divide by the number of **valid** values, and check that it isn't 0 first."
explanation: |
  Two separate problems: `float("oops")` raises `ValueError` (handled by skipping), and dividing by `len(values)` is wrong once some are skipped and crashes when it's 0. Counting the valid values fixes both.
---

`safe_average` gets a list of strings typed by users. It should **skip** anything that isn't a number, average the rest, and return `None` if there's nothing to average. Right now it crashes on bad input and on an empty list. Fix it.
