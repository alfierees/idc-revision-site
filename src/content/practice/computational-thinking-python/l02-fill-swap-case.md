---
title: "Shout and whisper"
subject: computational-thinking-python
kind: "fill"
level: "warm-up"
lecture: 2
order: 5
topics:
  - "strings"
  - "methods"
  - "len"
starter: |
  word = input("A word: ")
  print(word.___())
  print(word.___())
  print("It has", ___(word), "letters")
  print("Starts with a?", word.___("a"))
solution: |
  word = input("A word: ")
  print(word.upper())
  print(word.lower())
  print("It has", len(word), "letters")
  print("Starts with a?", word.startswith("a"))
tests:
  - stdin: ["apple"]
    stdout: |
      A word: APPLE
      apple
      It has 5 letters
      Starts with a? True
  - stdin: ["Banana"]
    stdout: |
      A word: BANANA
      banana
      It has 6 letters
      Starts with a? False
hints:
  - "The methods are `upper`, `lower` and `startswith`; the length is a built-in function, not a method."
explanation: |
  Methods are called with a dot (`word.upper()`), while `len` is a built-in function that takes the string as an argument. `startswith` returns a boolean.
---

Fill the blanks so the program prints the word in capitals, then in lower case, then its length, then whether it starts with `a`:

```text
A word: apple
APPLE
apple
It has 5 letters
Starts with a? True
```
