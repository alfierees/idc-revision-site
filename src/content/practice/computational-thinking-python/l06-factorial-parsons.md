---
title: "Factorial function"
subject: computational-thinking-python
kind: "parsons"
level: "warm-up"
lecture: 6
order: 7
topics:
  - "functions"
  - "for"
  - "range"
solution: |
  def factorial(n):
      result = 1
      for i in range(2, n + 1):
          result *= i
      return result
distractors:
  - "        return result"
  - "    result = 0"
tests:
  - call: "factorial(5)"
    expect: "120"
  - call: "factorial(0)"
    expect: "1"
  - call: "factorial(1)"
    expect: "1"
hints:
  - "What should the result start at so that multiplying doesn't wipe it out?"
  - "`return` belongs after the loop, at the function's indentation level."
explanation: |
  A product accumulator starts at 1 (starting at 0 would make everything 0). The loop multiplies in 2 to `n`, and `return` sits **after** the loop. Indented inside the loop, it would return after the first multiplication.
---

Order the lines to make `factorial(n)`, which returns $n! = 1 \times 2 \times \dots \times n$ (and `factorial(0)` is 1). Two lines don't belong.
