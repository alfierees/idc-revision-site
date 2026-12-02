---
title: "Tracing process_string"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 75
topics:
  - "run-length encoding"
  - "neighbours"
  - "tracing"
source: "2025 Moed A, Q4 (15 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
code: |
  def process_string(text):
      result = ""
      count = 1
      for i in range(len(text)-1):
          if text[i] == text[i+1]:
              count += 1
          else:
              result += text[i] + str(count)
              count = 1
      result += text[-1] + str(count)
      return result
  print(process_string("aabbbcc"))
  print(process_string("abcd"))
  print(process_string("zzzz"))
output: |-
  a2b3c2
  a1b1c1d1
  z4
hints:
  - "The run is only written out when the next character is **different**."
  - "The last run is written after the loop."
explanation: |
  Run-length encoding: each run of equal characters becomes the character followed by the run length. The loop compares neighbours and flushes a run when they differ; the final run has no different neighbour, so it is flushed after the loop.
---

The paper's call plus two more. Predict all three lines, then describe the function in one sentence.
