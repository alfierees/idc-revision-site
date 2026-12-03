---
title: "Reverse a list in place"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 42
topics:
  - "lists"
  - "swap"
  - "in place"
source: "2023 practice exam, Q2a (10 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
starter: |
  def reverse_in_place(lst):
      pass


  letters = ['c', 'x', 'e', 'b', 'a']
  reverse_in_place(letters)
  print(letters)
solution: |
  def reverse_in_place(lst):
      for i in range(len(lst) // 2):
          j = len(lst) - 1 - i
          lst[i], lst[j] = lst[j], lst[i]


  letters = ['c', 'x', 'e', 'b', 'a']
  reverse_in_place(letters)
  print(letters)
tests:
  - name: "the paper's example"
    check: |
      l = ['c', 'x', 'e', 'b', 'a']
      reverse_in_place(l)
      assert l == ['a', 'b', 'e', 'x', 'c'], f"got {l}"
  - name: "even length and empty"
    check: |
      l = [1, 2, 3, 4]
      reverse_in_place(l)
      assert l == [4, 3, 2, 1], f"got {l}"
      e = []
      reverse_in_place(e)
      assert e == []
  - name: "it's the same list object"
    check: |
      l = [1, 2, 3]
      same = l
      reverse_in_place(l)
      assert same is l and l == [3, 2, 1], "reverse the list itself; don't build a new one"
  - name: "no slicing, reverse() or reversed()"
    check: |
      import inspect, re
      src = inspect.getsource(reverse_in_place)
      assert "reverse" not in src.replace("reverse_in_place", ""), "reverse / reversed are forbidden"
      assert not re.search(r"\[[^\]]*:[^\]]*\]", src), "slicing is forbidden"
hints:
  - "Swap the first and last items, then the second and second-to-last, and so on."
  - "Stop at the middle (`len(lst) // 2`), or you'll swap everything back."
explanation: |
  Swap mirrored pairs for the first half of the list. Python's parallel assignment `lst[i], lst[j] = lst[j], lst[i]` swaps without a temporary variable. Going past the middle would undo the swaps.
---

Write `reverse_in_place(lst)`, which reverses the list's order **in place**. It is forbidden to create another list, use slicing, or use `reverse` / `reversed`.

`['c', 'x', 'e', 'b', 'a']` becomes `['a', 'b', 'e', 'x', 'c']`.
