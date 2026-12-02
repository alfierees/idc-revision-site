---
title: "Code understanding: scope"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 21
topics:
  - "scope"
  - "NameError"
source: "2022 Moed A, Part One (a) (5 pts)"
paper: "pp-02-scope-error-digit-sums-list-palindrome-substring-count-2022-moed-a"
mock: true
code: |
  def do_something(num):
      num = 1
      return num + num

  x = 4
  y = 5
  print(do_something(num))
output: "NameError: name 'num' is not defined"
hints:
  - "Where does the name `num` exist?"
explanation: |
  `num` is a parameter, so it exists only inside `do_something` while it runs. The call's argument is evaluated at the global level first, where there is no `num`, so Python raises `NameError` before the function starts.
---

Write what appears on screen. If the program crashes, write the error's last line.
