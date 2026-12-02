---
title: "Walkthrough: second smallest in one pass"
subject: computational-thinking-python
kind: walkthrough
order: 10
description: "An exam question (2023 Moed B) solved out loud: from the question to a plan, to code, to the edge cases that cost marks."
---

> **The question.** Write a function that accepts a list of numbers (at least 2) and returns the **second smallest** number. Do not sort the list. Full marks only for a solution that passes over the list **once** and doesn't change it. For example `[8, 3, 5, 1, 4, 7]` → `3` and `[3, 5, 2, 2]` → `2`.

## 1. Understand the question

Before any code, make sure you could do it by hand. Read `[8, 3, 5, 1, 4, 7]` left to right and say out loud what you'd remember:

- "8 is the smallest so far. Then 3, smaller, so 3 is the smallest and 8 is second."
- "5: not smaller than 3, but smaller than 8, so 5 is now second."
- "1: new smallest! The old smallest, 3, becomes second."
- "4 and 7 beat neither."

Answer: 3. Notice what you kept in your head: **two numbers**, the smallest and the second smallest. That's the whole trick.

Also notice the second example, `[3, 5, 2, 2]` → `2`. The two 2's count separately, so the second smallest can **equal** the smallest.

## 2. Plan in plain English

```text
start: smallest and second = the first two items, in the right order
for every other item:
    if it's smaller than smallest:
        second becomes smallest      (the old champion moves down)
        smallest becomes the item
    else if it's smaller than second:
        second becomes the item
return second
```

The order of the two lines in the first branch matters: if you overwrite `smallest` first, you lose the value that should move down to `second`.

## 3. Write the code

```python
def second_smallest(lst):
    if lst[0] < lst[1]:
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
```

Run it, then press **Step through** on the first list and watch `smallest` and `second` change exactly as in step 1.

## 4. Test the edges

The examples in a question are never the whole story. Try:

```python
print(second_smallest([2, 1]))        # exactly two items, smaller one second
print(second_smallest([5, 5, 5]))     # all equal
print(second_smallest([1, 2, 3, 0]))  # new smallest at the very end
print(second_smallest([-4, -9, 0]))   # negatives
```

A common bug is starting with `smallest = 0`. That breaks as soon as every number is positive (nothing is smaller than 0), which is why we start from the list's own first two items.

## 5. Why not just sort?

`sorted(lst)[1]` gives the same answer in one line, but the question forbids sorting, and sorting does far more work than one pass. Reading the restrictions in a question is part of the answer: here they're worth 3 of the 10 marks.

## Your turn

```pyexercise
id: pp06-second-smallest
```
