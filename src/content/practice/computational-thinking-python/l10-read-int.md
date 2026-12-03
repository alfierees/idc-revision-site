---
title: "Keep asking until it's a number"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 10
order: 1
topics:
  - "try/except"
  - "ValueError"
  - "input"
mock: true
starter: |+
  # Ask for an age until the user types a whole number, then print it.
solution: |
  while True:
      try:
          age = int(input("Age: "))
          break
      except ValueError:
          print("That's not a whole number.")
  print("Age accepted:", age)
tests:
  - stdin: ["21"]
    contains: ["Age accepted: 21"]
  - stdin: ["twenty", "21.5", "21"]
    contains: ["That's not a whole number.", "Age accepted: 21"]
  - name: "no error message for a good first answer"
    stdin: ["30"]
    stdout: |
      Age: Age accepted: 30
hints:
  - "`int(\"twenty\")` raises a `ValueError`. Catch it with `try` / `except ValueError:`."
  - "A `while True:` loop with `break` once the conversion succeeds is the neatest shape."
explanation: |
  Put only the risky line inside `try`. If `int(...)` succeeds, `break` leaves the loop; if it raises `ValueError`, the `except` prints the message and the loop asks again. Catching the specific `ValueError` (not every error) is good practice.
---

Ask for an age. If what's typed isn't a whole number, print `That's not a whole number.` and ask again. When it works, print `Age accepted: N`.

```text
Age: twenty
That's not a whole number.
Age: 21
Age accepted: 21
```
