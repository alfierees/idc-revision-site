---
title: "is_list_palindrom"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 23
topics:
  - "lists"
  - "indexing"
  - "palindrome"
source: "2022 Moed A, Part Two (b) (8 pts)"
paper: "pp-02-scope-error-digit-sums-list-palindrome-substring-count-2022-moed-a"
mock: true
starter: |
  def is_list_palindrom(lst):
      pass
solution: |
  def is_list_palindrom(lst):
      for i in range(len(lst) // 2):
          if lst[i] != lst[len(lst) - 1 - i]:
              return False
      return True
tests:
  - call: "is_list_palindrom([6, 10, 6, 6, 7, 7, 6, 6, 7, 7])"
    expect: "False"
  - call: "is_list_palindrom([0, 1, 2, 3, 3, 2, 1, 0])"
    expect: "True"
  - call: "is_list_palindrom([\"aaa\", \"cab\", \"ddd\", \"cab\", \"aaa\"])"
    expect: "True"
  - call: "is_list_palindrom([])"
    expect: "True"
  - call: "is_list_palindrom([5])"
    expect: "True"
  - call: "is_list_palindrom([1, 2])"
    expect: "False"
hints:
  - "Compare position `i` with its mirror `len(lst) - 1 - i`, for the first half only."
  - "Or: a palindrome equals its own reverse, `lst[::-1]`."
explanation: |
  Compare each element in the first half with its mirror and return `False` at the first mismatch; reaching the end means `True`. The one-liner `return lst == lst[::-1]` also earns full marks.
---

Implement `is_list_palindrom(lst)`: the list's elements all have the same type (but don't assume which). Return `True` if the list reads the same reversed, else `False`.
