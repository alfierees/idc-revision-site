---
title: "Sort by length with a lambda"
subject: computational-thinking-python
kind: "fill"
level: "core"
lecture: 6
order: 8
topics:
  - "lambda"
  - "sorted"
  - "key"
  - "map/filter"
starter: |
  words = ["kiwi", "fig", "banana", "apple"]
  by_length = sorted(words, key=___)
  print(by_length)
  long_words = list(___(lambda w: len(w) > 4, words))
  print(long_words)
  lengths = list(map(___, words))
  print(lengths)
solution: |
  words = ["kiwi", "fig", "banana", "apple"]
  by_length = sorted(words, key=lambda w: len(w))
  print(by_length)
  long_words = list(filter(lambda w: len(w) > 4, words))
  print(long_words)
  lengths = list(map(len, words))
  print(lengths)
tests:
  - stdout: |
      ['fig', 'kiwi', 'apple', 'banana']
      ['banana', 'apple']
      [4, 3, 6, 5]
hints:
  - "`key=` takes a function that gives each item's sort value: `lambda w: len(w)` (or just `len`)."
  - "`filter` keeps items where the function returns `True`; `map` applies a function to every item."
explanation: |
  Functions are values, so you can pass them to `sorted`, `filter` and `map`. `key=len` and `key=lambda w: len(w)` are equivalent.
---

Fill the blanks so the program prints:

```text
['fig', 'kiwi', 'apple', 'banana']
['banana', 'apple']
[4, 3, 6, 5]
```
