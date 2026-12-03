---
title: "Walkthrough: the most common item"
subject: computational-thinking-python
kind: walkthrough
order: 11
description: "The counting-dictionary pattern, built from scratch: it solves a whole family of exam questions."
---

> **The problem.** Write `most_common(items)` that returns the item that appears most often in a list. If several tie, return any of them. For example `most_common(["a", "b", "a", "c", "a", "b"])` → `"a"`.

## 1. Understand it

By hand, you'd make a tally: a: ||| b: || c: |. Then pick the biggest tally. Two separate jobs: **count**, then **find the biggest**. Splitting a problem into jobs like this is the most useful habit in programming.

## 2. Job one: count

A tally is a mapping from item to count, and that's exactly what a dictionary is.

```text
counts = empty dictionary
for each item:
    if we've seen it: add 1 to its count
    otherwise: its count is 1
```

`counts.get(item, 0)` gives the current count, or 0 the first time, which collapses the if/else into one line:

```python
items = ["a", "b", "a", "c", "a", "b"]
counts = {}
for item in items:
    counts[item] = counts.get(item, 0) + 1
print(counts)
```

## 3. Job two: find the biggest

"Remember the best so far" is the same pattern as finding a maximum by hand:

```python
counts = {"a": 3, "b": 2, "c": 1}
best = None
for item in counts:
    if best is None or counts[item] > counts[best]:
        best = item
print(best)
```

Starting from `best = None` (rather than some made-up item) means it works for any list. Python also has a shortcut, `max(counts, key=counts.get)`, which is fine to use when the question allows it.

## 4. Put it together and test

```python
def most_common(items):
    counts = {}
    for item in items:
        counts[item] = counts.get(item, 0) + 1
    best = None
    for item in counts:
        if best is None or counts[item] > counts[best]:
            best = item
    return best

print(most_common(["a", "b", "a", "c", "a", "b"]))
print(most_common([7]))
print(most_common("mississippi"))   # works on strings too
```

What should it return for an empty list? Here, `None`. Deciding that on purpose (and saying so in a comment) is what separates a full-marks answer from a lucky one.

## 5. Where else this pattern appears

The same counting dictionary solves: the most common 3-letter substring (2022 Moed A), counting words, the first character that appears only once (2022 Moed B), and checking whether two words are anagrams. Once it's in your fingers, all of those become short.

## Your turn

```pyexercise
id: l07-most-common
```
