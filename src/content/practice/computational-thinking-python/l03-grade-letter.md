---
title: "Score to letter grade"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 3
order: 2
topics:
  - "if/elif/else"
  - "validation"
mock: true
starter: |+
  score = int(input("Score (0-100): "))
solution: |
  score = int(input("Score (0-100): "))
  if score < 0 or score > 100:
      print("Invalid score")
  elif score >= 90:
      print("Grade: A")
  elif score >= 80:
      print("Grade: B")
  elif score >= 70:
      print("Grade: C")
  elif score >= 60:
      print("Grade: D")
  else:
      print("Grade: F")
tests:
  - stdin: ["95"]
    contains: ["Grade: A"]
  - stdin: ["90"]
    contains: ["Grade: A"]
  - stdin: ["89"]
    contains: ["Grade: B"]
  - stdin: ["70"]
    contains: ["Grade: C"]
  - stdin: ["60"]
    contains: ["Grade: D"]
  - stdin: ["12"]
    contains: ["Grade: F"]
  - stdin: ["101"]
    contains: ["Invalid score"]
  - stdin: ["-5"]
    contains: ["Invalid score"]
hints:
  - "Check the invalid case **first**, then go from the highest grade down."
  - "With `elif`, only the first true branch runs, so after `score >= 90` fails you already know the score is below 90."
explanation: |
  An `if / elif / else` ladder checks conditions top to bottom and runs only the first true branch, so each test only needs a lower bound. Exam fare and discount questions (2025 Moed A, 2023 Moed B) are exactly this shape.
---

Read a score and print its letter grade: 90 and above is `A`, 80 to 89 `B`, 70 to 79 `C`, 60 to 69 `D`, below 60 `F`. Print `Invalid score` for anything outside 0 to 100.

```text
Score (0-100): 85
Grade: B
```
