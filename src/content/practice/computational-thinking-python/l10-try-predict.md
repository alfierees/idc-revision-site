---
title: "try, except, else, finally"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 10
order: 2
topics:
  - "exceptions"
  - "finally"
code: |
  def divide(a, b):
      try:
          result = a / b
      except ZeroDivisionError:
          print("can't divide by zero")
          return None
      else:
          print("ok")
          return result
      finally:
          print("done", a, b)

  print(divide(6, 3))
  print(divide(1, 0))
output: |-
  ok
  done 6 3
  2.0
  can't divide by zero
  done 1 0
  None
hints:
  - "`else` runs only when the `try` block raised nothing."
  - "`finally` always runs, even when the function is returning, before the value reaches the caller."
explanation: |
  With no error, `try` then `else` run; `finally` prints before the returned value reaches `print`, which is why `done 6 3` comes before `2.0`. With `b = 0`, the `except` branch runs, then `finally`, then the caller prints `None`.
---

Predict the output, paying attention to **when** `finally` runs relative to the `return`.
