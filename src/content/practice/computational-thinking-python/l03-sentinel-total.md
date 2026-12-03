---
title: "Add numbers until 0"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 3
order: 6
topics:
  - "while"
  - "sentinel"
  - "accumulator"
starter: |+
  total = 0
  # Read numbers until the user types 0, then print the total and the count
solution: |
  total = 0
  count = 0
  n = int(input("Number (0 to stop): "))
  while n != 0:
      total += n
      count += 1
      n = int(input("Number (0 to stop): "))
  print("Total:", total)
  print("Count:", count)
tests:
  - stdin: ["5", "3", "-2", "0"]
    contains: ["Total: 6", "Count: 3"]
  - stdin: ["0"]
    contains: ["Total: 0", "Count: 0"]
  - stdin: ["10", "0"]
    contains: ["Total: 10", "Count: 1"]
hints:
  - "Two accumulators: `total` adds each number, `count` adds 1 each time."
  - "Read the first number before the loop so the condition has something to test."
explanation: |
  This is the sentinel loop from the lecture: read before the loop, process and re-read inside it. Because 0 is checked in the condition before it's added, it never affects the total or count.
---

Read whole numbers until the user types `0` (the **sentinel**, which isn't counted). Then print the total and how many numbers were entered:

```text
Number (0 to stop): 5
Number (0 to stop): 3
Number (0 to stop): -2
Number (0 to stop): 0
Total: 6
Count: 3
```
