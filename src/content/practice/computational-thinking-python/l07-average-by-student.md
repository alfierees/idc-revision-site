---
title: "Average grade per student"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 7
order: 6
topics:
  - "dict"
  - "tuples"
  - "accumulators"
mock: true
starter: |
  def averages(records):
      pass


  grades = [("Avi", 80), ("Bat", 92), ("Avi", 70), ("Bat", 100), ("Gil", 65)]
  print(averages(grades))
solution: |
  def averages(records):
      totals = {}
      counts = {}
      for name, grade in records:
          totals[name] = totals.get(name, 0) + grade
          counts[name] = counts.get(name, 0) + 1
      return {name: totals[name] / counts[name] for name in totals}


  grades = [("Avi", 80), ("Bat", 92), ("Avi", 70), ("Bat", 100), ("Gil", 65)]
  print(averages(grades))
tests:
  - call: "averages([(\"Avi\", 80), (\"Bat\", 92), (\"Avi\", 70), (\"Bat\", 100), (\"Gil\", 65)])"
    expect: "{'Avi': 75.0, 'Bat': 96.0, 'Gil': 65.0}"
  - call: "averages([])"
    expect: "{}"
  - call: "averages([(\"Noa\", 90)])"
    expect: "{'Noa': 90.0}"
hints:
  - "Keep two dictionaries, totals and counts, or one dictionary of `[total, count]` lists."
  - "Unpack each tuple in the loop header: `for name, grade in records:`."
explanation: |
  Accumulate a total and a count per name, then divide at the end. The final dictionary comprehension builds the answer in one line; a loop that fills a new dictionary is just as good in an exam.
---

`records` is a list of `(name, grade)` tuples; a student can appear several times. Return a dictionary mapping each name to their **average** grade (as a float), names in first-seen order.
