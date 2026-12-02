---
title: "Equal or the same object?"
subject: computational-thinking-python
kind: "predict"
level: "core"
lecture: 9
order: 4
topics:
  - "class"
  - "__eq__"
  - "__repr__"
  - "is"
code: |
  class Card:
      def __init__(self, rank, suit):
          self.rank = rank
          self.suit = suit

      def __repr__(self):
          return f"{self.rank} of {self.suit}"

  a = Card(7, "hearts")
  b = Card(7, "hearts")
  print(a, a == b, a is a)

  class Card2(Card):
      def __eq__(self, other):
          return self.rank == other.rank and self.suit == other.suit

  c = Card2(7, "hearts")
  d = Card2(7, "hearts")
  print(c == d, c is d)
output: |-
  7 of hearts False True
  True False
hints:
  - "Without `__eq__`, `==` falls back to \"is it the very same object?\""
explanation: |
  `__repr__` controls printing. Without `__eq__`, `a == b` is only `True` if they're the same object, so two identical-looking cards are not equal. Defining `__eq__` (as in 2025 Moed A's `Employee` class) makes `==` compare the attributes; `is` still checks identity.
---

Predict the output. What does `==` compare when a class doesn't define `__eq__`?
