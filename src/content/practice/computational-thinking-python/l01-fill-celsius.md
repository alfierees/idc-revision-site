---
title: "Celsius to Fahrenheit"
subject: computational-thinking-python
kind: "fill"
level: "warm-up"
lecture: 1
order: 4
topics:
  - "input"
  - "type casting"
  - "arithmetic"
starter: |
  c = ___(input("Degrees Celsius: "))
  f = c * ___ + 32
  print(c, "C is", ___, "F")
solution: |
  c = float(input("Degrees Celsius: "))
  f = c * 9 / 5 + 32
  print(c, "C is", f, "F")
tests:
  - stdin: ["100"]
    contains: ["100.0 C is 212.0 F"]
  - stdin: ["37.5"]
    contains: ["37.5 C is 99.5 F"]
hints:
  - "Decimals need `float`, not `int`."
  - "`9 / 5` is 1.8. Either works in the second blank."
explanation: |
  `float(...)` accepts `"37.5"` (while `int` would crash on it). The formula is `c * 9 / 5 + 32`, and the last blank is the variable holding the result, `f`.
---

Fill in the three blanks so the program converts Celsius to Fahrenheit using $F = C \times \frac{9}{5} + 32$. It must accept decimals like `37.5`.
