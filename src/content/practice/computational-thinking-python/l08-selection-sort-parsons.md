---
title: "Selection sort"
subject: computational-thinking-python
kind: "parsons"
level: "core"
lecture: 8
order: 3
topics:
  - "selection sort"
  - "nested loops"
  - "swap"
solution: |
  def selection_sort(lst):
      for i in range(len(lst)):
          smallest = i
          for j in range(i + 1, len(lst)):
              if lst[j] < lst[smallest]:
                  smallest = j
          lst[i], lst[smallest] = lst[smallest], lst[i]
      return lst
distractors:
  - "            lst[i], lst[j] = lst[j], lst[i]"
tests:
  - call: "selection_sort([5, 2, 9, 1])"
    expect: "[1, 2, 5, 9]"
  - call: "selection_sort([3, 3, 1])"
    expect: "[1, 3, 3]"
  - call: "selection_sort([])"
    expect: "[]"
hints:
  - "The inner loop only **remembers** where the smallest item is; the swap happens once per outer pass, after the inner loop."
explanation: |
  Selection sort does one swap per pass of the outer loop, after the inner loop has found the position of the minimum. Swapping inside the inner loop (the distractor) turns it into a different, messier algorithm. 2023 Moed B asked you to trace exactly this.
---

Order the lines to make selection sort: for each position `i`, find the smallest item in the rest of the list and swap it into position `i`. One line doesn't belong.
