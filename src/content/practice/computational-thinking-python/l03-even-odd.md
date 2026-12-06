---
title: "Even or odd"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 3
order: 1
topics:
  - "if/else"
  - "%"
starter: |+
  n = int(input("A whole number: "))
solution: |
  n = int(input("A whole number: "))
  if n % 2 == 0:
      print(n, "is even")
  else:
      print(n, "is odd")
tests:
  - stdin: ["4"]
    contains: ["4 is even"]
  - stdin: ["7"]
    contains: ["7 is odd"]
  - stdin: ["0"]
    contains: ["0 is even"]
  - stdin: ["-3"]
    contains: ["-3 is odd"]
hints:
  - "A number is even when the remainder after dividing by 2 is 0: `n % 2 == 0`."
explanation: |
  `%` gives the remainder. Note `==` (compare) in the condition, not `=` (assign), and the colon at the end of the `if` and `else` lines.
---

Read a whole number and print whether it is even or odd, e.g. `4 is even` or `7 is odd`.
