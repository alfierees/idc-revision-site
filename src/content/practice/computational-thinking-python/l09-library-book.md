---
title: "A Book class (exam style)"
subject: computational-thinking-python
kind: "write"
level: "exam"
lecture: 9
order: 5
topics:
  - "class"
  - "__init__"
  - "__repr__"
  - "__eq__"
  - "methods"
mock: true
starter: |
  class Book:
      def __init__(self, title, author, pages):
          pass

      def __repr__(self):
          pass

      def __eq__(self, other):
          pass

      def reading_time(self, pages_per_hour):
          pass


  b1 = Book("Dune", "Herbert", 412)
  print(b1)
solution: |
  class Book:
      def __init__(self, title, author, pages):
          self.title = title
          self.author = author
          self.pages = pages
          self.borrowed = False

      def __repr__(self):
          return f"{self.title} by {self.author} ({self.pages} pages)"

      def __eq__(self, other):
          return self.title == other.title and self.author == other.author

      def reading_time(self, pages_per_hour):
          return self.pages / pages_per_hour


  b1 = Book("Dune", "Herbert", 412)
  print(b1)
tests:
  - name: "__init__ stores the attributes"
    check: |
      b = Book("Dune", "Herbert", 412)
      assert (b.title, b.author, b.pages) == ("Dune", "Herbert", 412), "store title, author and pages as attributes"
      assert b.borrowed is False, "a new book should have borrowed = False"
  - call: "repr(Book(\"Dune\", \"Herbert\", 412))"
    expect: "'Dune by Herbert (412 pages)'"
  - call: "Book(\"Dune\", \"Herbert\", 412) == Book(\"Dune\", \"Herbert\", 500)"
    expect: "True"
  - call: "Book(\"Dune\", \"Herbert\", 412) == Book(\"Emma\", \"Austen\", 412)"
    expect: "False"
  - call: "Book(\"Dune\", \"Herbert\", 412).reading_time(40)"
    expect: "10.3"
hints:
  - "`__repr__` must **return** the string (an f-string is easiest), not print it."
  - "`__eq__(self, other)` compares `self.title` with `other.title`, and the authors."
explanation: |
  The class-completion question rewards precision: `__repr__` returns an exact string, `__eq__` returns a boolean built from attributes of `self` and `other`, and every attribute is set in `__init__` (including ones not passed in, like `borrowed`).
---

Modelled on 2025 Moed A Q5 (the `Employee` class). Complete `Book`:

- `__init__` stores `title`, `author`, `pages`, and sets `borrowed` to `False`.
- `__repr__` returns exactly `Dune by Herbert (412 pages)`.
- Two books are equal (`==`) when their title **and** author match (page counts can differ between editions).
- `reading_time(pages_per_hour)` returns the hours needed to read the book.
