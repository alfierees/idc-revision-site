---
title: "The most common item"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 7
order: 3
topics:
  - "dict"
  - "frequency counter"
  - "max"
mock: true
starter: |
  def most_common(items):
      pass
solution: |
  def most_common(items):
      counts = {}
      for x in items:
          counts[x] = counts.get(x, 0) + 1
      best = None
      for x in items:
          if best is None or counts[x] > counts[best]:
              best = x
      return best
tests:
  - call: "most_common([\"a\", \"b\", \"a\", \"c\", \"a\", \"b\"])"
    expect: "'a'"
  - call: "most_common([3, 1, 3, 1, 2])"
    expect: "3"
  - call: "most_common([7])"
    expect: "7"
  - name: "ties go to whichever appears first"
    call: "most_common([\"x\", \"y\", \"y\", \"x\"])"
    expect: "'x'"
hints:
  - "First count everything into a dictionary."
  - "Then walk the list (not the dictionary) and keep the item with the highest count, using `>` so earlier items win ties."
explanation: |
  Two passes: build the counts, then find the maximum. Walking the original list in order and replacing only on a strictly bigger count gives the tie-break for free. (`max(counts, key=counts.get)` also works, since dictionaries keep insertion order.)
---

Return the item that appears most often in the list. If there's a tie, return the one that appears **first** in the list.
