---
title: "How to practise (start here)"
subject: computational-thinking-python
kind: guide
order: 1
description: "A plan for going from reading code to writing it, and what to do when you're stuck."
---

Programming is a skill like a language or an instrument: reading about it doesn't make you able to do it. The good news is that the gap closes fast once you **type and run code every day**, even for 20 minutes. Everything on this site runs in your browser, so you can practise anywhere, on a laptop or a phone.

## A plan that works

1. **Read a lecture with your hands on the code.** Every Python example in the [lectures](/subjects/computational-thinking-python/lectures) has a **Run** button. Before you press it, guess what it will print. Then press **Edit**, change one thing (a number, a condition, the order of two lines) and run it again. If you were surprised, press **Step through** and watch the variables change line by line.
2. **Do that lecture's warm-ups.** They practise one idea at a time. A green "All tests pass" is the goal.
3. **Then the core exercises.** These are the size of a typical course exercise.
4. **Then a guided project.** It joins the ideas together into a real program, one stage at a time.
5. **Before the exam, the past papers.** The coding questions there are runnable and checked by tests, and there are multiple-choice practice papers too.

## When you're stuck

Being stuck is normal. It is where the learning actually happens, so don't jump to the solution after 30 seconds. Try these in order:

1. **Say what the program should do in plain English**, step by step, as if explaining it to a friend. Write the steps as comments. Then turn each comment into one or two lines of code.
2. **Run what you have**, even if it's half finished. Add `print(...)` lines to see what your variables hold.
3. **Read the error message from the bottom up.** The last line says *what* went wrong; the `Line N` above it says *where*. The site adds a plain-English hint under common errors. The [error guide](/subjects/computational-thinking-python/practice/guides/02-reading-error-messages) explains each one.
4. **Use Step through.** Watching the variables usually shows the exact line where reality and your plan split.
5. **Take a hint.** Each exercise has a few, from a nudge to almost the answer.
6. **Only then look at the solution**, and when you do, close it and write the code again yourself from memory.

## Small habits that save hours

- Give variables names that say what they hold: `total_price`, not `x`.
- Build programs in small steps and run after each one. Ten lines that work beat fifty that don't.
- `input()` always gives you text. Convert with `int(...)` or `float(...)` before doing maths.
- A function that `print`s an answer is not the same as one that `return`s it. Exam questions almost always want `return`.
- Test the edges: an empty list, a single item, the number 0, a negative number.

## Try it now

Change the message and the number of times it repeats, then run it:

```python
message = "I can do this"
for i in range(3):
    print(i + 1, message)
```

Then open the [Practice page](/subjects/computational-thinking-python/practice) and start with the Lecture 1 warm-ups.
