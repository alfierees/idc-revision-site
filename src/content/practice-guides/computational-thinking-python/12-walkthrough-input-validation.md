---
title: "Walkthrough: keep asking until the input is valid"
subject: computational-thinking-python
kind: walkthrough
order: 12
description: "The input loop that appears in almost every Part A program, with and without try/except."
---

> **The problem.** Ask the user for a number of tickets between 1 and 10. Keep asking until they give a valid answer, then print it. Letters, decimals and out-of-range numbers are all invalid.

Almost every "write the main program" question in the past papers needs a loop like this, so it's worth learning as one block.

## 1. The shape of the loop

```text
repeat forever:
    ask
    if the answer is valid: stop repeating
    otherwise: say what was wrong
use the answer
```

"Repeat forever, stop when valid" is `while True:` with a `break`. It's simpler than a `while` with a condition here, because you can't test the answer before you've asked once.

## 2. First version: digits only

`.isdigit()` is `True` when every character is a digit, so it rejects letters, `-3` and `2.5`:

```python
while True:
    text = input("How many tickets (1-10)? ")
    if text.isdigit() and 1 <= int(text) <= 10:
        break
    print("Please type a whole number from 1 to 10.")
tickets = int(text)
print("You chose", tickets, "tickets")
```

Run it and try `abc`, `0`, `11`, `2.5`, then `3`. The order inside the `if` matters: `int(text)` only runs if `text.isdigit()` was true first, because `and` stops as soon as one side is false.

## 3. Second version: try / except

When the input could be a negative number or a decimal you want to accept, `try`/`except` is the general tool:

```python
while True:
    try:
        tickets = int(input("How many tickets (1-10)? "))
    except ValueError:
        print("That isn't a whole number.")
        continue
    if 1 <= tickets <= 10:
        break
    print("It has to be from 1 to 10.")
print("You chose", tickets, "tickets")
```

`continue` jumps straight back to the top of the loop, skipping the range check, because there's no number to check.

## 4. Make it a function

In the exam, wrapping it in a function makes the main program shorter and earns marks for structure:

```python
def ask_int(prompt, low, high):
    while True:
        try:
            value = int(input(prompt))
        except ValueError:
            print("That isn't a whole number.")
            continue
        if low <= value <= high:
            return value
        print(f"It has to be from {low} to {high}.")

tickets = ask_int("How many tickets (1-10)? ", 1, 10)
age = ask_int("Your age? ", 0, 120)
print(tickets, age)
```

`return` inside the loop ends both the loop and the function, so no `break` is needed.

## Your turn

```pyexercise
id: l03-validate-range
```
