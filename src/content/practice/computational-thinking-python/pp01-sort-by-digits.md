---
title: "Sort by number of digits"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 11
topics:
  - "sorting"
  - "len(str(n))"
  - "in place"
source: "Undated practice exam, Q1a (15 pts)"
paper: "pp-01-digit-count-sort-float-digits-binary-search-trace-practice-exam-undated"
mock: true
starter: |
  def sort_by_dig_num(lst):
      pass


  print(sort_by_dig_num([1234567, 23456, 345, 34, 3, 4567, 456]))
solution: |
  def sort_by_dig_num(lst):
      for index in range(1, len(lst)):
          current = lst[index]
          current_digits = len(str(current))
          position = index - 1
          while position >= 0 and len(str(lst[position])) > current_digits:
              lst[position + 1] = lst[position]
              position -= 1
          lst[position + 1] = current
      return lst


  print(sort_by_dig_num([1234567, 23456, 345, 34, 3, 4567, 456]))
tests:
  - name: "the paper's example"
    check: |
      nums = [1234567, 23456, 345, 34, 3, 4567, 456]
      res = sort_by_dig_num(list(nums))
      assert isinstance(res, list), "return the list"
      assert sorted(res) == sorted(nums), f"the result must contain the same numbers, got {res}"
      lens = [len(str(x)) for x in res]
      assert lens == sorted(lens), f"not ordered by number of digits: {res}"
  - name: "already ordered and single item"
    check: |
      assert sort_by_dig_num([5]) == [5]
      assert sort_by_dig_num([1, 22, 333]) == [1, 22, 333]
  - name: "many ties"
    check: |
      nums = [10, 1, 99, 5, 1000, 7, 12]
      res = sort_by_dig_num(list(nums))
      lens = [len(str(x)) for x in res]
      assert sorted(res) == sorted(nums) and lens == sorted(lens), f"got {res}"
  - name: "no built-in sorting"
    check: |
      import inspect, re
      src = "".join(inspect.getsource(f) for f in [sort_by_dig_num])
      assert not re.search(r"\bsort(ed)?\b", src), "The question forbids built-in sorting (sort / sorted)."
hints:
  - "`len(str(n))` is the number of digits."
  - "Any simple sort works (insertion, selection, bubble) if you compare digit counts instead of the numbers."
explanation: |
  Insertion sort with `len(str(n))` as the comparison key: take each number and shift the numbers with **more** digits one place right until its spot is found. Using a strict `>` keeps equal-length numbers in their original order.
---

Write `sort_by_dig_num(lst)`, which receives a list of positive integers and returns the numbers in ascending order of **how many digits** they have. Numbers with the same number of digits may come in any order. **It is forbidden to use Python's sorting functions.**

For `[1234567, 23456, 345, 34, 3, 4567, 456]` the result is `[3, 34, 345, 456, 4567, 23456, 1234567]` (or with `345` and `456` swapped).
