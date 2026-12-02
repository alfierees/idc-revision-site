---
title: "Reading error messages"
subject: computational-thinking-python
kind: guide
order: 2
description: "Every common Python error, a small program that causes it, and how to fix it. Run each one."
---

An error message is Python telling you exactly what confused it. Read it **from the bottom up**: the last line is the type of error and a description, and the `Line N` above it is where it happened.

Each example below is broken on purpose. Run it, read the error, then press **Edit** and fix it. For the mistakes that *don't* cause an error (the program runs but gives the wrong answer), see [Common mistakes](/subjects/computational-thinking-python/exam-prep/common-mistakes).

## SyntaxError: Python can't read the code

Usually a missing `:` after `if`/`for`/`while`/`def`, a missing bracket, or `=` where `==` was meant.

```python
age = 20
if age >= 18
    print("adult")
```

Fix: add the colon, `if age >= 18:`. When the line Python points at looks fine, check the line **above** it for an unclosed bracket.

## IndentationError: the spaces don't line up

Python uses indentation to know which lines belong to an `if`, a loop or a function.

```python
for i in range(3):
print(i)
```

Fix: indent the body by 4 spaces. Every line in the same block needs the same indentation.

## NameError: a name Python doesn't know

A typo, using a variable before it's created, or using a function's local variable outside it.

```python
total = 10
print(totl)
```

Fix: spell the name exactly the same way each time (`total`). Capitals matter too: `Total` is a different name.

## TypeError: the wrong kind of value

The classic is adding text to a number, often because `input()` returns text.

```python
age = "20"
print(age + 1)
```

Fix: convert first, `int(age) + 1`, or make it text, `age + "1"`, depending on what you want. Calling a function with the wrong number of arguments is also a TypeError.

## ValueError: right type, impossible value

```python
number = int("twelve")
```

Fix: you can only convert text that looks like a number. When the text comes from a user, catch it with `try`/`except ValueError` (see [[Lec_10-Exceptions and File IO]]).

## IndexError: past the end of a list or string

Indexes run from `0` to `len(...) - 1`.

```python
scores = [70, 85, 90]
print(scores[3])
```

Fix: the last item is `scores[2]`, or `scores[-1]`. In loops, `range(len(scores))` stops at the right place; `range(len(scores) + 1)` goes one too far.

## KeyError: a key that isn't in the dictionary

```python
prices = {"apple": 0.5, "bread": 2.2}
print(prices["milk"])
```

Fix: check first with `if "milk" in prices:`, or use `prices.get("milk", 0)` to get a default instead of an error.

## AttributeError: that type doesn't have that method

```python
numbers = [3, 1, 2]
numbers.push(4)
```

Fix: lists use `append`. This error also appears when a variable holds `None` by accident, for example `x = numbers.sort()` then `x.append(...)`, because `sort()` returns `None`.

## ZeroDivisionError

```python
scores = []
average = sum(scores) / len(scores)
```

Fix: check for an empty list before dividing, `if len(scores) > 0:`.

## The loop that never ends

No error at all: the program just keeps running, because the loop's condition never becomes false. The site stops it after a few seconds.

```python
count = 0
while count < 5:
    print(count)
```

Fix: something inside the loop must move towards the end, here `count += 1`. Use **Step through** to watch the condition.
