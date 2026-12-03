---
title: "Running totals"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 4
order: 6
topics:
  - "lists"
  - "accumulator"
  - "append"
starter: |+
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]
  # Build a new list where each item is the sum of nums up to that point.
solution: |
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]

  totals = []
  running = 0
  for x in nums:
      running += x
      totals.append(running)
  print(totals)
tests:
  - stdin: ["1 2 3 4"]
    contains: ["[1, 3, 6, 10]"]
  - stdin: ["5 -5 5"]
    contains: ["[5, 0, 5]"]
  - stdin: ["7"]
    contains: ["[7]"]
hints:
  - "Keep a `running` total and `append` it after each addition."
explanation: |
  One accumulator (`running`) and one output list. This is the "cumulative sum" exercise from the lecture's companion notebook, and the same build-a-new-list shape shows up in most exam Part A questions.
---

Print a new list of **running totals** (cumulative sums): item `i` is the sum of `nums[0]` up to `nums[i]`.

```text
Numbers, separated by spaces: 1 2 3 4
[1, 3, 6, 10]
```
