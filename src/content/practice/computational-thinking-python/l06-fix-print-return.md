---
title: "Print is not return"
subject: computational-thinking-python
kind: "fix"
level: "warm-up"
lecture: 6
order: 2
topics:
  - "return"
  - "None"
starter: |
  def average(nums):
      print(sum(nums) / len(nums))


  result = average([4, 6, 8])
  print("Double the average:", result * 2)
solution: |
  def average(nums):
      return sum(nums) / len(nums)


  result = average([4, 6, 8])
  print("Double the average:", result * 2)
tests:
  - call: "average([4, 6, 8])"
    expect: "6.0"
  - call: "average([1, 2])"
    expect: "1.5"
  - name: "the main program prints 12.0"
    contains: ["Double the average: 12.0"]
hints:
  - "What does a function return if it never says `return`?"
explanation: |
  A function without `return` returns `None`. The function **printed** 6.0 but handed back `None`, and `None * 2` is a `TypeError`. This is the single most common bug in exam answers: if the question says "returns", use `return`.
---

**Run** this program. The average appears, then it crashes. Fix the function so the program works.
