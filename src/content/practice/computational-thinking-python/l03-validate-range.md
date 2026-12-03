---
title: "Ask until the input is valid"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 3
order: 5
topics:
  - "while"
  - "validation"
  - "input"
mock: true
starter: |+
  # Keep asking until the user types a number from 1 to 10.
solution: |
  n = int(input("Pick a number from 1 to 10: "))
  while n < 1 or n > 10:
      print("Out of range, try again.")
      n = int(input("Pick a number from 1 to 10: "))
  print("Thanks, you chose", n)
tests:
  - stdin: ["5"]
    contains: ["Thanks, you chose 5"]
  - stdin: ["0", "11", "7"]
    contains: ["Out of range, try again.", "Thanks, you chose 7"]
  - stdin: ["-1", "-2", "1"]
    contains: ["Thanks, you chose 1"]
hints:
  - "Ask once **before** the loop, and again at the **end** of the loop body."
  - "The loop condition describes a **bad** answer: `n < 1 or n > 10`."
explanation: |
  The pattern is: read, `while` invalid: complain and read again, then use the value. The condition must use `or` (the number is bad if it's too small **or** too big).
---

Ask for a number from 1 to 10. While the number is outside that range, print `Out of range, try again.` and ask again. When it's valid, print `Thanks, you chose N`.

```text
Pick a number from 1 to 10: 0
Out of range, try again.
Pick a number from 1 to 10: 11
Out of range, try again.
Pick a number from 1 to 10: 7
Thanks, you chose 7
```

Validation loops like this appear in five of the seven past papers.
