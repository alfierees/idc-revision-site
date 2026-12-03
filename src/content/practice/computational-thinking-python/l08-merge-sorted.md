---
title: "Merge two sorted lists"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 8
order: 5
topics:
  - "two pointers"
  - "while"
  - "lists"
starter: |
  def merge(a, b):
      pass
solution: |
  def merge(a, b):
      result = []
      i = j = 0
      while i < len(a) and j < len(b):
          if a[i] <= b[j]:
              result.append(a[i])
              i += 1
          else:
              result.append(b[j])
              j += 1
      result.extend(a[i:])
      result.extend(b[j:])
      return result
tests:
  - call: "merge([1, 4, 9], [2, 3, 10, 11])"
    expect: "[1, 2, 3, 4, 9, 10, 11]"
  - call: "merge([], [1, 2])"
    expect: "[1, 2]"
  - call: "merge([5], [])"
    expect: "[5]"
  - call: "merge([1, 1], [1])"
    expect: "[1, 1, 1]"
  - name: "doesn't call sort or sorted"
    check: |
      import inspect
      src = inspect.getsource(merge)
      assert "sort" not in src, "Merge by walking both lists, without sort()/sorted()"
hints:
  - "Keep an index into each list, `i` and `j`."
  - "When one list runs out, add whatever is left of the other."
explanation: |
  The two-pointer merge looks at each item once. The loop runs while both lists have items; afterwards at most one list has leftovers, and `extend` with a slice adds them. 2023 Moed A asked for an in-place version that merges from the back.
---

`a` and `b` are each sorted. Return one sorted list with all their items, **without** using `sort` or `sorted`: walk both lists at once, always taking the smaller front item.
