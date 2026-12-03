---
title: "Code understanding: lst[i % 2]"
subject: computational-thinking-python
kind: "predict"
level: "core"
order: 31
topics:
  - "for"
  - "%"
  - "indexing"
source: "2022 Moed B, Part 1 (b) (5 pts)"
paper: "pp-03-code-reading-first-unique-character-csv-sum-2022-moed-b"
mock: true
code: |
  lst = [1,2,3,4,5,6,7,8,9,10]
  for i in lst:
      print(lst[i%2],end=",")
output: "2,1,2,1,2,1,2,1,2,1,"
hints:
  - "`for i in lst` gives the **values** 1 to 10, not indices."
  - "`i % 2` is only ever 0 or 1."
explanation: |
  Odd values give `i % 2 == 1`, so `lst[1]`, which is 2; even values give `lst[0]`, which is 1. `end=","` keeps everything on one line with a comma after each item.
---

What does the code print? (Write it exactly, including commas.)
