---
title: "Whose x is it?"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 6
order: 4
topics:
  - "scope"
  - "parameters"
code: |
  x = 10

  def change(x):
      x = x + 5
      return x

  def show():
      print("inside:", x)

  y = change(x)
  print(x, y)
  show()
  nums = [1, 2]

  def grow(lst):
      lst.append(3)

  grow(nums)
  print(nums)
output: |-
  10 15
  inside: 10
  [1, 2, 3]
hints:
  - "A parameter is a new local variable: assigning to it doesn't touch the global `x`."
  - "A list passed to a function is the **same** list, so `append` changes the caller's list."
explanation: |
  Inside `change`, `x` is a local parameter: `x = x + 5` rebinds the local name only, so the global `x` stays 10 and `y` is 15. `show` has no local `x`, so it reads the global one. But `grow` receives the same list object as `nums` and **mutates** it with `append`, so the change is visible outside.
---

Predict the output. This is the kind of scope question the 2022 papers asked: say what prints and **why**.
