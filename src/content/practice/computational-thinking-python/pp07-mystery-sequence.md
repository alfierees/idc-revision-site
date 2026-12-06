---
title: "mystery_sequence(7)"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 74
topics:
  - "Fibonacci"
  - "tracing"
  - "print end"
source: "2025 Moed A, Q3 (15 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
code: |
  def mystery_sequence(n):
      a = 1
      b = 1
      print(a, end=" ")
      print(b, end=" ")
      for i in range(n-2):
          c = a + b
          print(c, end=" ")
          a = b
          b = c
  mystery_sequence(7)
output: "1 1 2 3 5 8 13"
hints:
  - "Each new number is the sum of the previous two; the loop runs `n - 2` times."
explanation: |
  The first 7 Fibonacci numbers. The loop runs 5 times (`range(5)`), printing 2, 3, 5, 8, 13 after the two 1s.
---

Predict the printed output (the trailing space doesn't matter here).
