---
title: "math and statistics"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 11
order: 1
topics:
  - "math"
  - "statistics"
  - "import"
code: |
  import math
  from statistics import mean, median

  print(math.floor(-2.5), math.ceil(-2.5), math.sqrt(49))
  print(math.pi > 3.14, round(math.pi, 3))
  print(mean([1, 2, 3, 10]), median([1, 2, 3, 10]))
output: |-
  -3 -2 7.0
  True 3.142
  4 2.5
hints:
  - "`floor` rounds down (towards minus infinity), `ceil` rounds up."
  - "With an even number of values, the median is the average of the middle two."
explanation: |
  `floor(-2.5)` is `-3` and `ceil(-2.5)` is `-2`. `math.sqrt` always returns a float. `mean([1, 2, 3, 10])` is `16 / 4 = 4` (an int here, because the data are ints and divide exactly), and the median of four values averages the middle two: `(2 + 3) / 2 = 2.5`.
---

Predict the output.
