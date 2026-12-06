---
title: "is_prime(n)"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 6
order: 3
topics:
  - "functions"
  - "loops"
  - "early return"
mock: true
starter: |
  def is_prime(n):
      pass


  print([x for x in range(20) if is_prime(x)])
solution: |
  def is_prime(n):
      if n < 2:
          return False
      d = 2
      while d * d <= n:
          if n % d == 0:
              return False
          d += 1
      return True


  print([x for x in range(20) if is_prime(x)])
tests:
  - call: "is_prime(2)"
    expect: "True"
  - call: "is_prime(13)"
    expect: "True"
  - call: "is_prime(1)"
    expect: "False"
  - call: "is_prime(0)"
    expect: "False"
  - call: "is_prime(49)"
    expect: "False"
  - call: "is_prime(97)"
    expect: "True"
  - call: "[x for x in range(30) if is_prime(x)]"
    expect: "[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"
hints:
  - "Handle `n < 2` first."
  - "Try every divisor from 2 upwards; if one divides `n` exactly, return `False` straight away."
  - "Only return `True` **after** the loop has checked every divisor."
explanation: |
  Return `False` the moment a divisor is found; reaching the end of the loop means none was found, so return `True` **after** the loop. Putting `return True` inside the loop (in an `else`) is a classic mistake: it would decide after checking only one divisor. Checking `d * d <= n` is enough, as the lecture's appendix shows.
---

Write `is_prime(n)` that returns `True` if `n` is prime and `False` otherwise. Remember 0 and 1 are **not** prime.
