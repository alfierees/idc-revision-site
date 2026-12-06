---
title: "Unique items, first-seen order"
subject: computational-thinking-python
kind: "fill"
level: "core"
lecture: 4
order: 5
topics:
  - "lists"
  - "in"
  - "append"
starter: |
  words = input("Words: ").split()
  unique = ___
  for w in words:
      if w ___ unique:
          unique.___(w)
  print(unique)
solution: |
  words = input("Words: ").split()
  unique = []
  for w in words:
      if w not in unique:
          unique.append(w)
  print(unique)
tests:
  - stdin: ["to be or not to be"]
    contains: ["['to', 'be', 'or', 'not']"]
  - stdin: ["a a a"]
    contains: ["['a']"]
hints:
  - "Start with an empty list."
  - "Only add a word if it is **not in** the list yet."
explanation: |
  Start with `[]`, and append a word only when `w not in unique`. (A `set` would also remove duplicates, but sets don't keep the order.)
---

Fill the blanks so the program prints each word once, in the order it first appears.
