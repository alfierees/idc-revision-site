---
title: "7 BOOM"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 5
order: 3
topics:
  - "list comprehension"
  - "str"
  - "%"
mock: true
starter: |+
  n = int(input("Up to: "))
  # Build the 7-boom list for 1..n and print it
solution: |
  n = int(input("Up to: "))
  result = ["BOOM" if i % 7 == 0 or "7" in str(i) else i for i in range(1, n + 1)]
  print(result)
tests:
  - stdin: ["8"]
    contains: ["[1, 2, 3, 4, 5, 6, 'BOOM', 8]"]
  - stdin: ["17"]
    contains: ["[1, 2, 3, 4, 5, 6, 'BOOM', 8, 9, 10, 11, 12, 13, 'BOOM', 15, 16, 'BOOM']"]
  - stdin: ["1"]
    contains: ["[1]"]
hints:
  - "`\"7\" in str(i)` checks for the digit."
  - "In a comprehension, a conditional **expression** goes at the front: `[A if cond else B for i in ...]`."
explanation: |
  `range(1, n + 1)` covers 1 to `n`. The conditional expression `"BOOM" if ... else i` picks the item; it sits at the front of the comprehension because it chooses a value rather than filtering items out.
---

The lecture's game: count from 1 to `n`, but replace any number that is divisible by 7 **or** contains the digit 7 with `"BOOM"`. Print the resulting list.

```text
Up to: 17
[1, 2, 3, 4, 5, 6, 'BOOM', 8, 9, 10, 11, 12, 13, 'BOOM', 15, 16, 'BOOM']
```

Try it with a normal loop first, then as a one-line list comprehension.
