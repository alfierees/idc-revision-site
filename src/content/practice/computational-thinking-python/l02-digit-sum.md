---
title: "Sum of a 3-digit number's digits"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 2
order: 2
topics:
  - "//"
  - "%"
  - "input"
mock: true
starter: |+
  n = int(input("A 3-digit number: "))
  # Find the hundreds, tens and units digits using // and %
solution: |
  n = int(input("A 3-digit number: "))
  hundreds = n // 100
  tens = n // 10 % 10
  units = n % 10
  print("Digit sum:", hundreds + tens + units)
tests:
  - stdin: ["472"]
    contains: ["Digit sum: 13"]
  - stdin: ["100"]
    contains: ["Digit sum: 1"]
  - stdin: ["999"]
    contains: ["Digit sum: 27"]
hints:
  - "`n % 10` is the last digit. `n // 10` chops the last digit off."
  - "The tens digit is the last digit of `n // 10`."
explanation: |
  `n // 100` gives the hundreds digit, `n // 10 % 10` the tens, and `n % 10` the units. Digit tricks with `//` and `%` come up again and again in the exams (2022 Moed A, the undated practice paper).
---

Read a 3-digit number and print the sum of its digits, **using only arithmetic** (`//` and `%`, no strings):

```text
A 3-digit number: 472
Digit sum: 13
```
