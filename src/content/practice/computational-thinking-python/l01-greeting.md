---
title: "Greet the user"
subject: computational-thinking-python
kind: "write"
level: "warm-up"
lecture: 1
order: 2
topics:
  - "input"
  - "print"
  - "type casting"
starter: |+
  # Ask for a name and a birth year, then print the greeting.
  name = input("Name: ")
solution: |
  name = input("Name: ")
  year = int(input("Birth year: "))
  age = 2026 - year
  print("Hi", name + "!", "In 2026 you turn", age)
tests:
  - stdin: ["Dana", "2006"]
    contains: ["Hi Dana!", "In 2026 you turn 20"]
  - stdin: ["Omer", "1999"]
    contains: ["Hi Omer!", "In 2026 you turn 27"]
hints:
  - "`input()` always returns **text**. Convert the year with `int(...)` before doing maths with it."
  - "`print(\"Hi\", name + \"!\", ...)` glues the `!` straight onto the name, with commas adding spaces elsewhere."
explanation: |
  `input` returns a string, so `int(input(...))` turns the year into a number you can subtract. `name + "!"` joins two strings with no space; the commas in `print` add the spaces between the other parts.
---

Write a program that asks for the user's **name** and **birth year**, then prints a greeting with the age they turn in 2026:

```text
Name: Dana
Birth year: 2006
Hi Dana! In 2026 you turn 20
```

Press **Run** to try it yourself (you'll be asked to type), then **Check** to run the tests.
