---
title: "Second smallest in one pass"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 61
topics:
  - "running minimum"
  - "one pass"
  - "no sorting"
source: "2023 Moed B, Q1a (10 pts)"
paper: "pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b"
mock: true
starter: |
  def second_smallest(lst):
      pass


  print(second_smallest([8, 3, 5, 1, 4, 7]))
  print(second_smallest([3, 5, 2, 2]))
solution: |
  def second_smallest(lst):
      if lst[0] <= lst[1]:
          smallest, second = lst[0], lst[1]
      else:
          smallest, second = lst[1], lst[0]
      for i in range(2, len(lst)):
          if lst[i] < smallest:
              second = smallest
              smallest = lst[i]
          elif lst[i] < second:
              second = lst[i]
      return second


  print(second_smallest([8, 3, 5, 1, 4, 7]))
  print(second_smallest([3, 5, 2, 2]))
tests:
  - call: "second_smallest([8, 3, 5, 1, 4, 7])"
    expect: "3"
  - call: "second_smallest([3, 5, 2, 2])"
    expect: "2"
  - call: "second_smallest([1, 2, 3])"
    expect: "2"
  - call: "second_smallest([3, 2, 1])"
    expect: "2"
  - call: "second_smallest([-1.5, 4.0, -7.25, 0.0])"
    expect: "-1.5"
  - name: "the list is not changed"
    check: |
      l = [8, 3, 5, 1, 4, 7]
      second_smallest(l)
      assert l == [8, 3, 5, 1, 4, 7], "don't modify the list"
  - name: "no sorting"
    check: |
      import inspect, re
      src = "".join(inspect.getsource(f) for f in [second_smallest])
      assert not re.search(r"\bsort(ed)?\b", src), "The question forbids built-in sorting (sort / sorted)."
hints:
  - "Track two variables, `smallest` and `second`, starting from the first two items in the right order."
  - "A new item smaller than `smallest` pushes the old `smallest` down to `second`."
explanation: |
  Keep the two smallest values seen so far. A new minimum demotes the old one to second place; a value between them replaces the second. One pass, no changes to the list.
---

Return the second smallest number in a list of more than 2 real numbers. **Don't sort**, and don't change the list. Full marks need **one pass**.

`[8, 3, 5, 1, 4, 7]` gives `3`. `[3, 5, 2, 2]` gives `2` (the two 2s count separately).
