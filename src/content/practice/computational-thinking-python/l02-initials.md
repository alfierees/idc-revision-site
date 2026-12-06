---
title: "Initials from a full name"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 2
order: 3
topics:
  - "strings"
  - "indexing"
  - "find"
  - "upper"
starter: |+
  full = input("Full name: ")
solution: |
  full = input("Full name: ")
  space = full.find(" ")
  first = full[0]
  last = full[space + 1]
  print("Initials:", first.upper() + "." + last.upper() + ".")
tests:
  - stdin: ["dana levi"]
    contains: ["Initials: D.L."]
  - stdin: ["Yossi Cohen"]
    contains: ["Initials: Y.C."]
  - stdin: ["a b"]
    contains: ["Initials: A.B."]
hints:
  - "`full.find(\" \")` gives the index of the space."
  - "The last name's first letter is the character right **after** the space."
explanation: |
  `find` returns the position of the space, so `full[space + 1]` is the first letter of the surname. `.upper()` returns a new capitalised string; strings are never changed in place.
---

Read a first and last name separated by **one space** and print the initials in capitals:

```text
Full name: dana levi
Initials: D.L.
```
