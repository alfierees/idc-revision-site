---
title: "Sliding window of three strings"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 43
topics:
  - "lists"
  - "range"
  - "neighbours"
source: "2023 practice exam, Q2b (10 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
starter: |
  def triples(lst):
      pass
solution: |
  def triples(lst):
      result = []
      for i in range(len(lst) - 2):
          result.append(lst[i] + lst[i + 1] + lst[i + 2])
      return result
tests:
  - call: "triples(['a', 'b', 'c', 'd', 'e'])"
    expect: "['abc', 'bcd', 'cde']"
  - call: "triples(['x', 'y', 'z'])"
    expect: "['xyz']"
  - call: "triples(['ab', 'c', 'de', 'f'])"
    expect: "['abcde', 'cdef']"
hints:
  - "The last window starts at index `len(lst) - 3`, so loop over `range(len(lst) - 2)`."
explanation: |
  A window starting at `i` uses `i`, `i + 1` and `i + 2`, so the loop must stop two before the end to avoid an `IndexError`. Neighbour questions like this (and 2025's run-length encoding) are all about getting the range right.
---

Write `triples(lst)`: given a list of at least three strings, return a **new** list where each item joins three neighbouring strings.

`['a', 'b', 'c', 'd', 'e']` gives `['abc', 'bcd', 'cde']`.
