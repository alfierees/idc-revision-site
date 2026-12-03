---
title: "Your first function"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 6
order: 1
topics:
  - "def"
  - "return"
starter: |
  def area(width, height):
      # return the area of the rectangle
      pass


  print(area(3, 4))
solution: |
  def area(width, height):
      return width * height


  print(area(3, 4))
tests:
  - call: "area(3, 4)"
    expect: "12"
  - call: "area(2.5, 2)"
    expect: "5.0"
  - call: "area(0, 7)"
    expect: "0"
hints:
  - "Replace `pass` with a `return` statement."
explanation: |
  A function hands its result back with `return`. The caller decides what to do with it: print it, store it, or use it in another calculation.
---

Complete `area(width, height)` so it **returns** the area of a rectangle. The tests call your function directly, e.g. `area(3, 4)` must give `12`.
