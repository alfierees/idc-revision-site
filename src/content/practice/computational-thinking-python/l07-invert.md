---
title: "Invert a dictionary"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 7
order: 4
topics:
  - "dict"
  - "items"
  - "lists in dicts"
starter: |
  def invert(d):
      pass
solution: |
  def invert(d):
      result = {}
      for key, value in d.items():
          if value not in result:
              result[value] = []
          result[value].append(key)
      return result
tests:
  - call: "invert({\"Avi\": \"B\", \"Bat\": \"A\", \"Gil\": \"B\"})"
    expect: "{'B': ['Avi', 'Gil'], 'A': ['Bat']}"
  - call: "invert({})"
    expect: "{}"
  - call: "invert({1: 'x'})"
    expect: "{'x': [1]}"
hints:
  - "Loop with `for key, value in d.items():`."
  - "The first time you see a grade, create an empty list for it."
explanation: |
  Several keys can share a value, so each grade maps to a list. "Create the list the first time, then append" is the standard way to group items. (`result.setdefault(value, []).append(key)` does both in one line.)
---

`d` maps students to grades. Return a new dictionary mapping each grade to the **list** of students with that grade, in the original order:

```python
invert({"Avi": "B", "Bat": "A", "Gil": "B"})
# {'B': ['Avi', 'Gil'], 'A': ['Bat']}
```
