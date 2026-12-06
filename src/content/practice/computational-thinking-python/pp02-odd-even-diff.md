---
title: "odd_even_diff"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 22
topics:
  - "digits"
  - "str"
  - "abs"
source: "2022 Moed A, Part Two (a) (12 pts)"
paper: "pp-02-scope-error-digit-sums-list-palindrome-substring-count-2022-moed-a"
mock: true
starter: |
  def odd_even_diff(num):
      pass


  print(odd_even_diff(1234567890))
  print(odd_even_diff(222222111111))
solution: |
  def odd_even_diff(num):
      odd_sum = 0
      even_sum = 0
      for char in str(num):
          if int(char) % 2 == 0:
              even_sum += int(char)
          else:
              odd_sum += int(char)
      return abs(odd_sum - even_sum)


  print(odd_even_diff(1234567890))
  print(odd_even_diff(222222111111))
tests:
  - call: "odd_even_diff(1234567890)"
    expect: "5"
  - call: "odd_even_diff(222222111111)"
    expect: "6"
  - call: "odd_even_diff(7)"
    expect: "7"
  - call: "odd_even_diff(0)"
    expect: "0"
hints:
  - "Loop over `str(num)` to visit each digit; `int(char)` turns it back into a number."
  - "`abs(...)` gives the absolute value."
explanation: |
  Visit each digit as a character, add it to the odd or even total by its remainder mod 2, and return the absolute difference.
---

Implement `odd_even_diff(num)`, which receives an integer and returns the **absolute** difference between the sum of its odd digits and the sum of its even digits.

`odd_even_diff(1234567890)` is `5`; `odd_even_diff(222222111111)` is `6`.
