---
title: "How many are above the average?"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 4
order: 2
topics:
  - "lists"
  - "for"
  - "sum/len"
starter: |+
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]
  # The line above reads the numbers into a list called nums.
solution: |
  nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]

  avg = sum(nums) / len(nums)
  count = 0
  for x in nums:
      if x > avg:
          count += 1
  print("Average:", avg)
  print("Above average:", count)
tests:
  - stdin: ["4 8 6 2"]
    contains: ["Average: 5.0", "Above average: 2"]
  - stdin: ["5 5 5"]
    contains: ["Average: 5.0", "Above average: 0"]
  - stdin: ["1 2 3 4 100"]
    contains: ["Average: 22.0", "Above average: 1"]
hints:
  - "`sum(nums) / len(nums)` is the average."
  - "Loop over the list with `for x in nums:` and count with an accumulator."
explanation: |
  Compute the average once, before the loop, then count with `count += 1` inside an `if`. Recomputing the average inside the loop would give the same answer but much more slowly.
---

The first line (given) reads numbers typed on one line into a list `nums`. Print their average and how many numbers are **strictly** above it:

```text
Numbers, separated by spaces: 4 8 6 2
Average: 5.0
Above average: 2
```
