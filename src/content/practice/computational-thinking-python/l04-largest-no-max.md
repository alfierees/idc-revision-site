---
title: "Largest without max()"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 4
order: 3
topics:
  - "lists"
  - "for"
  - "running maximum"
mock: true
starter: |+
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]
  # Find the largest number and its position WITHOUT using max() or sort.
solution: |
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]

  best = nums[0]
  pos = 0
  for i in range(1, len(nums)):
      if nums[i] > best:
          best = nums[i]
          pos = i
  print("Largest:", best, "at index", pos)
tests:
  - stdin: ["3 9 4 9 1"]
    contains: ["Largest: 9 at index 1"]
  - stdin: ["-5 -2 -8"]
    contains: ["Largest: -2 at index 1"]
  - stdin: ["7"]
    contains: ["Largest: 7 at index 0"]
  - stdin: ["1 2 3"]
    contains: ["Largest: 3 at index 2"]
hints:
  - "Start with `best = nums[0]`, not `best = 0`. Why does 0 fail for `-5 -2 -8`?"
  - "Use `range(len(nums))` (or `enumerate`) so you know each item's index."
  - "Use `>` rather than `>=` so a later equal value doesn't replace the first one."
explanation: |
  The running-maximum pattern: assume the first item is the best, then replace it whenever you see something bigger. Starting from `nums[0]` (not `0`) makes it work for all-negative lists. Using `>` keeps the **first** position when the maximum repeats.
---

Without `max()` or sorting, print the largest number and the index where it **first** appears:

```text
Numbers, separated by spaces: 3 9 4 9 1
Largest: 9 at index 1
```

It must work for negative numbers too.
