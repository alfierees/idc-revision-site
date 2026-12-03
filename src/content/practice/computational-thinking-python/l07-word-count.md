---
title: "Word frequencies"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 7
order: 1
topics:
  - "dict"
  - "frequency counter"
  - "split"
starter: |
  def word_count(text):
      pass


  print(word_count("the cat and the hat"))
solution: |
  def word_count(text):
      counts = {}
      for word in text.lower().split():
          counts[word] = counts.get(word, 0) + 1
      return counts


  print(word_count("the cat and the hat"))
tests:
  - call: "word_count(\"the cat and the hat\")"
    expect: "{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}"
  - call: "word_count(\"Go go GO\")"
    expect: "{'go': 3}"
  - call: "word_count(\"\")"
    expect: "{}"
hints:
  - "`text.lower().split()` gives the words."
  - "`counts.get(word, 0)` returns 0 for a word you haven't seen yet."
explanation: |
  The frequency counter is *the* dictionary pattern (it's in 2025 Moed A Q2 and 2022 Moed A). `counts.get(word, 0) + 1` handles new and old words in one line; the long form is `if word in counts: counts[word] += 1 else: counts[word] = 1`.
---

Return a dictionary mapping each word in `text` to how many times it appears. Ignore case: `"Go"` and `"go"` are the same word (store it in lower case).
