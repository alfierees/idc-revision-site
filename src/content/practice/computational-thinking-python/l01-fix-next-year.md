---
title: "Next year's age"
subject: computational-thinking-python
kind: "fix"
level: "warm-up"
lecture: 1
order: 3
topics:
  - "input"
  - "type casting"
starter: |
  age = input("How old are you? ")
  print("Next year you will be", age + 1)
solution: |
  age = int(input("How old are you? "))
  print("Next year you will be", age + 1)
tests:
  - stdin: ["19"]
    contains: ["Next year you will be 20"]
  - stdin: ["7"]
    contains: ["Next year you will be 8"]
hints:
  - "Read the last line of the error: Python can't add a number to a string. What type does `input` return?"
explanation: |
  `input` returns a `str`, and `"19" + 1` mixes a string with an int, which raises a `TypeError`. Converting with `int(...)` straight away makes `age` a number.
---

This program should print the user's age next year, but it crashes. **Run** it, read the error, and fix it.
