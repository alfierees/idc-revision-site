---
title: "Days between two dates"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 11
order: 2
topics:
  - "datetime"
  - "modules"
starter: |
  from datetime import date


  def days_between(start, end):
      # start and end are strings like "2026-01-31"
      pass
solution: |
  from datetime import date


  def days_between(start, end):
      y1, m1, d1 = [int(x) for x in start.split("-")]
      y2, m2, d2 = [int(x) for x in end.split("-")]
      return (date(y2, m2, d2) - date(y1, m1, d1)).days
tests:
  - call: "days_between(\"2026-01-01\", \"2026-03-01\")"
    expect: "59"
  - call: "days_between(\"2024-02-01\", \"2024-03-01\")"
    expect: "29"
  - call: "days_between(\"2026-05-10\", \"2026-05-10\")"
    expect: "0"
  - call: "days_between(\"2026-12-31\", \"2026-12-01\")"
    expect: "-30"
hints:
  - "Split the string on `-` and convert the parts to `int`."
  - "Subtracting two `date` objects gives a `timedelta`; its `.days` is what you want."
explanation: |
  Turn each string into a `date(year, month, day)`, subtract, and read `.days`. Letting the standard library do date arithmetic avoids every month-length and leap-year bug. (2023 Moed B's hotel-nights question did this by hand.)
---

Return the number of days from `start` to `end` (negative if `end` is earlier). Dates are strings like `"2026-01-31"`. Use the `datetime` module so leap years are handled for you.
