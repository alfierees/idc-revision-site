---
title: "Digit helpers and a main program"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 6
order: 6
topics:
  - "functions"
  - "%"
  - "//"
  - "main program"
mock: true
starter: |
  def count_digits(n):
      pass


  def reverse_number(n):
      pass
solution: |
  def count_digits(n):
      n = abs(n)
      count = 1
      while n >= 10:
          n //= 10
          count += 1
      return count


  def reverse_number(n):
      result = 0
      while n > 0:
          result = result * 10 + n % 10
          n //= 10
      return result
tests:
  - call: "count_digits(7)"
    expect: "1"
  - call: "count_digits(12345)"
    expect: "5"
  - call: "count_digits(0)"
    expect: "1"
  - call: "count_digits(-904)"
    expect: "3"
  - call: "reverse_number(1234)"
    expect: "4321"
  - call: "reverse_number(120)"
    expect: "21"
  - call: "reverse_number(5)"
    expect: "5"
  - name: "no strings allowed"
    check: |
      import inspect
      src = inspect.getsource(reverse_number) + inspect.getsource(count_digits)
      assert "str(" not in src, "Solve it with // and %, not str()"
hints:
  - "`n // 10` drops the last digit; keep doing it while `n >= 10` and count the steps."
  - "Build the reversed number with `result = result * 10 + n % 10`."
explanation: |
  Both functions peel digits off the right with `% 10` and `// 10`. Counting with `while n >= 10` (and starting the count at 1) makes 0 count as one digit; `abs` handles negatives. Reversing builds the new number by shifting left (`* 10`) and adding the next digit.
---

Exam-style, two parts. Use arithmetic only (no `str`):

1. `count_digits(n)` returns how many digits the integer `n` has. `count_digits(0)` is 1, and a minus sign isn't a digit.
2. `reverse_number(n)` returns a positive integer with its digits reversed: `reverse_number(1234)` is `4321`, and `reverse_number(120)` is `21`.
