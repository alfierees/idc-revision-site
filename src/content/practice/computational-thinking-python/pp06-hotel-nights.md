---
title: "Four Summers hotel"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 62
topics:
  - "split"
  - "validation"
  - "if/elif"
source: "2023 Moed B, Q2 a + b (20 pts)"
paper: "pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b"
mock: true
starter: |
  def number_of_nights(check_in, check_out):
      pass


  def total_price(nights, room_rate):
      pass
solution: |
  def number_of_nights(check_in, check_out):
      parts_in = check_in.split("/")
      parts_out = check_out.split("/")
      if len(parts_in) != 2 or len(parts_out) != 2:
          return -1
      try:
          day1, month1 = int(parts_in[0]), int(parts_in[1])
          day2, month2 = int(parts_out[0]), int(parts_out[1])
      except ValueError:
          return -1
      if not (1 <= day1 <= 30 and 1 <= day2 <= 30 and 1 <= month1 <= 12 and 1 <= month2 <= 12):
          return -1
      nights = (month2 - month1) * 30 + (day2 - day1)
      if nights <= 0:
          return -1
      return nights


  def total_price(nights, room_rate):
      price = nights * room_rate
      if nights > 7:
          return price * 0.8
      return price
tests:
  - call: "number_of_nights(\"07/05\", \"12/05\")"
    expect: "5"
  - call: "number_of_nights(\"27/09\", \"3/11\")"
    expect: "36"
  - call: "number_of_nights(\"30/01\", \"26/01\")"
    expect: "-1"
  - call: "number_of_nights(\"32/12\", \"12/-15\")"
    expect: "-1"
  - name: "same day isn't a stay"
    call: "number_of_nights(\"10/04\", \"10/04\")"
    expect: "-1"
  - name: "bad format"
    call: "number_of_nights(\"10-04\", \"12/04\")"
    expect: "-1"
  - call: "total_price(5, 700)"
    expect: "3500"
  - call: "total_price(10, 500)"
    expect: "4000.0"
  - name: "exactly 7 nights: no discount"
    call: "total_price(7, 100)"
    expect: "700"
hints:
  - "With 30-day months, a date is `month * 30 + day` days into the year, so nights = difference of those."
  - "Validate before computing; `int()` on something like `\"-15\"` works, so check the ranges."
explanation: |
  Converting each date to a day count (`month * 30 + day`) turns the cross-month case into one subtraction: 27/09 to 3/11 is `(11 - 9) * 30 + (3 - 27) = 36`. Validation returns -1 early. "More than 7" means `> 7`, so exactly 7 nights pays full price.
---

Dates are `day/month` strings; assume 30 days in every month and the same year.

- **a.** `number_of_nights(check_in, check_out)` returns the nights between the dates, or `-1` if anything is invalid: a bad format, a day outside 1 to 30, a month outside 1 to 12, or a check-out that isn't after the check-in. `"07/05"` to `"12/05"` is 5; `"27/09"` to `"3/11"` is 36.
- **b.** `total_price(nights, room_rate)` returns the price, with 20% off when the stay is **more than 7** nights.
