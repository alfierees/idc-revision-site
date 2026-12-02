---
title: "The countdown that never ends"
subject: computational-thinking-python
kind: "fix"
level: "warm-up"
lecture: 3
order: 3
topics:
  - "while"
  - "infinite loops"
starter: |
  n = int(input("Count down from: "))
  while n > 0:
      print(n)
  print("Liftoff!")
solution: |
  n = int(input("Count down from: "))
  while n > 0:
      print(n)
      n -= 1
  print("Liftoff!")
tests:
  - stdin: ["3"]
    stdout: |
      Count down from: 3
      2
      1
      Liftoff!
  - stdin: ["1"]
    stdout: |
      Count down from: 1
      Liftoff!
hints:
  - "Inside a `while` loop, something must change so that the condition eventually becomes `False`."
explanation: |
  Nothing inside the loop changed `n`, so `n > 0` stayed `True` forever. `n -= 1` (short for `n = n - 1`) moves the loop towards its end. Every `while` loop needs a step like this.
---

This countdown should print `3`, `2`, `1`, then `Liftoff!`. **Run** it and see what happens (press **Stop** if it runs away), then fix it.
