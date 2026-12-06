---
title: "Trace an in-place merge from the back"
subject: computational-thinking-python
kind: "predict"
level: "exam"
order: 54
topics:
  - "merge"
  - "three pointers"
  - "tracing"
source: "2023 Moed A, Q4 (15 pts)"
paper: "pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a"
mock: true
code: |
  def mystery(lst1, m, lst2, n):
      i = m - 1
      j = n - 1
      k = m + n - 1
      while j >= 0:
          if i >= 0 and lst1[i] > lst2[j]:
              lst1[k] = lst1[i]
              i -= 1
          else:
              lst1[k] = lst2[j]
              j -= 1
          k -= 1


  nums1 = sorted([3, 1, 6, 22, 14])
  nums2 = sorted([16, 8, 3])
  print(nums1)
  print(nums2)
  padding = [0] * len(nums2)
  nums1.extend(padding)
  mystery(nums1, len(nums1) - len(padding), nums2, len(nums2))
  print(nums1)
output: |-
  [1, 3, 6, 14, 22]
  [3, 8, 16]
  [1, 3, 3, 6, 8, 14, 16, 22]
hints:
  - "Both lists are sorted first. Then the larger of the two last items is written into the last free slot, again and again."
explanation: |
  Three pointers walk backwards: `i` (last real item of `lst1`), `j` (last of `lst2`) and `k` (last free slot). Writing the larger value at `k` each time merges the lists without overwriting anything still needed. The result is the sorted union, with both 3s kept.
---

Predict the three lines.
