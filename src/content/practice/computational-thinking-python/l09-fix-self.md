---
title: "The missing self"
subject: computational-thinking-python
kind: "fix"
level: "warm-up"
lecture: 9
order: 3
topics:
  - "class"
  - "self"
starter: |
  class Counter:
      def __init__(self):
          count = 0

      def increment(self):
          self.count += 1

      def get(self):
          return count


  c = Counter()
  c.increment()
  c.increment()
  print(c.get())
solution: |
  class Counter:
      def __init__(self):
          self.count = 0

      def increment(self):
          self.count += 1

      def get(self):
          return self.count


  c = Counter()
  c.increment()
  c.increment()
  print(c.get())
tests:
  - name: "prints 2"
    stdout: |
      2
  - name: "a fresh counter is 0"
    check: "assert Counter().get() == 0"
hints:
  - "`count = 0` inside `__init__` creates a local variable that disappears when the method ends."
  - "Attributes must always be written with `self.` in front."
explanation: |
  Without `self.`, `count` is a local variable of the method, not an attribute of the object. Both `__init__` and `get` need `self.count`.
---

This counter should print `2`. It crashes. There are **two** places to fix.
