---
title: "Multiple-Choice Practice Paper 3"
label: "MCQ Practice 3"
topics: "String methods, loops, list traps, tuples, functions, dictionaries, searching, classes, files, modules"
type: past-paper
status: practice
exam: "Written for this site to practise a multiple-choice exam. Not an official paper."
semester: 1
year: 1
course: "Computational Thinking & Python"
tags:
  - python
  - multiple-choice
  - practice
subject: computational-thinking-python
in_scope: true
---

# Multiple-Choice Practice Paper 3

> [!info] About this paper
> 21 multiple-choice questions in course order, written for this site because this year's exam may be multiple choice. They are not from an official paper. Every code answer was checked by running it in Python. Pick an answer to see whether it's right and why each option is right or wrong; after answering you can run the code yourself.

## Q1 — Repeat and join

**Question.** What does this print?

```python
print(3 * "ab" + "c")
```

- A. It raises a `TypeError`
- B. `abcabcabc`
- C. `3abc`
- D. `abababc`

**Answer: D.**

`3 * "ab"` is `"ababab"` (multiplication first), then `+ "c"` gives `"abababc"`.

Run it and change it to see why:

```python
print(3 * "ab" + "c")
```

> [!failure] Why the others are wrong
> - **A:** int * str is allowed: it repeats the string.
> - **B:** `*` binds tighter than `+`, so only `"ab"` is repeated.
> - **C:** `3 * "ab"` repeats the string 3 times.

Revise it in [[Lec_01-Hello World|Lecture 1: Hello World]].

## Q2 — Converting numbers

**Question.** What does this print?

```python
print(int(7.9), round(7.5), float(3))
```

- A. `8 8 3.0`
- B. `7 8 3`
- C. `7 7 3`
- D. `7 8 3.0`

**Answer: D.**

`int(7.9)` truncates to 7. `round(7.5)` is 8 (halves go to the even neighbour). `float(3)` is `3.0`.

Run it and change it to see why:

```python
print(int(7.9), round(7.5), float(3))
```

> [!failure] Why the others are wrong
> - **A:** `int()` cuts off the decimals; it doesn't round.
> - **B:** `float(3)` prints as `3.0`.
> - **C:** `round(7.5)` goes to the nearest even number, 8; `float(3)` is `3.0`.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q3 — Slicing past the end

**Question.** What does this print?

```python
print("Python"[2:100])
```

- A. `ython`
- B. `tho`
- C. `thon`
- D. It raises a `IndexError`

**Answer: C.**

A slice's stop can be past the end: Python just stops at the last character. `"Python"[2:]` is `"thon"`.

Run it and change it to see why:

```python
print("Python"[2:100])
```

> [!failure] Why the others are wrong
> - **A:** Index 2 is `t`.
> - **B:** The slice runs to the end of the string, since 100 is past it.
> - **D:** Slices never raise IndexError; they just stop at the end of the string.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q4 — split with an empty field

**Question.** What does this print?

```python
print("a,b,,c".split(","))
```

- A. `['a', 'b', ',', 'c']`
- B. `['a', 'b', 'c']`
- C. `['a,b,,c']`
- D. `['a', 'b', '', 'c']`

**Answer: D.**

Splitting on `,` cuts at every comma, so `,,` gives an empty string `''` in the middle.

Run it and change it to see why:

```python
print("a,b,,c".split(","))
```

> [!failure] Why the others are wrong
> - **A:** The separators themselves are removed.
> - **B:** Two commas in a row leave an empty string between them.
> - **C:** The separator `","` is in the string, so it gets cut.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q5 — join

**Question.** What does this print?

```python
print(" - ".join(["a", "b", "c"]))
```

- A. `a - b - c - `
- B. `a - b - c`
- C. `abc`
- D. `['a', 'b', 'c']`

**Answer: B.**

`sep.join(items)` glues the items with `sep` in between: `"a - b - c"`.

Run it and change it to see why:

```python
print(" - ".join(["a", "b", "c"]))
```

> [!failure] Why the others are wrong
> - **A:** `join` puts the separator only *between* items.
> - **C:** The separator `" - "` goes between each pair.
> - **D:** `join` returns one string, not a list.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q6 — Counting with in

**Question.** What does this print?

```python
count = 0
for c in "Mississippi":
    if c in "sp":
        count += 1
print(count)
```

- A. `1`
- B. `6`
- C. `4`
- D. `0`

**Answer: B.**

`c in "sp"` is true for each s (4) and each p (2): 6.

Run it and change it to see why:

```python
count = 0
for c in "Mississippi":
    if c in "sp":
        count += 1
print(count)
```

> [!failure] Why the others are wrong
> - **A:** `c` is one letter at a time, so `in` checks letter by letter.
> - **C:** The p's count too.
> - **D:** `c in "sp"` checks if `c` is one of the letters s or p.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q7 — index, count, max

**Question.** What does this print?

```python
lst = [3, 1, 4, 1, 5]
print(lst.index(1), lst.count(1), max(lst))
```

- A. `1 2 5`
- B. `0 2 5`
- C. `1 1 5`
- D. `3 2 5`

**Answer: A.**

The first 1 is at index 1, there are two 1's, and the biggest value is 5.

Run it and change it to see why:

```python
lst = [3, 1, 4, 1, 5]
print(lst.index(1), lst.count(1), max(lst))
```

> [!failure] Why the others are wrong
> - **B:** Index 0 holds 3; the first 1 is at index 1.
> - **C:** 1 appears twice.
> - **D:** `index` gives the *first* position of the value.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q8 — Removing while looping

**Question.** What does this print?

```python
lst = [2, 4, 6, 7]
for x in lst:
    if x % 2 == 0:
        lst.remove(x)
print(lst)
```

- A. `[2, 4, 6, 7]`
- B. `[4, 7]`
- C. `[7]`
- D. It raises a `RuntimeError`

**Answer: B.**

The loop walks by position. It removes 2 (list is now [4, 6, 7]) then moves to position 1, which is 6, skipping 4. It removes 6, leaving [4, 7]. Loop over a copy (`lst[:]`) or build a new list instead.

Run it and change it to see why:

```python
lst = [2, 4, 6, 7]
for x in lst:
    if x % 2 == 0:
        lst.remove(x)
print(lst)
```

> [!failure] Why the others are wrong
> - **A:** `remove` really does change the list.
> - **C:** Removing items during the loop shifts the rest left, so the loop skips some.
> - **D:** Lists don't stop you changing them in a loop; they just behave surprisingly.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q9 — range with a step

**Question.** What does this print?

```python
print(list(range(2, 11, 4)))
```

- A. `[2, 6]`
- B. `[4, 8]`
- C. `[2, 6, 10, 14]`
- D. `[2, 6, 10]`

**Answer: D.**

From 2 in steps of 4: 2, 6, 10. The next, 14, is past the stop of 11.

Run it and change it to see why:

```python
print(list(range(2, 11, 4)))
```

> [!failure] Why the others are wrong
> - **A:** 10 is below the stop value 11, so it's included.
> - **B:** `range` starts at its first argument, 2.
> - **C:** 14 is past the stop value 11.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q10 — A list inside a tuple

**Question.** What does this print?

```python
t = (1, [2, 3])
t[1].append(4)
print(t)
```

- A. `(1, [2, 3], 4)`
- B. `(1, [2, 3, 4])`
- C. `(1, [2, 3])`
- D. It raises a `TypeError`

**Answer: B.**

A tuple can't change which objects it holds, but the list it holds is still mutable. So `t` becomes `(1, [2, 3, 4])`.

Run it and change it to see why:

```python
t = (1, [2, 3])
t[1].append(4)
print(t)
```

> [!failure] Why the others are wrong
> - **A:** 4 goes into the inner list, not the tuple.
> - **C:** `append` changes the list in place.
> - **D:** We're not assigning to the tuple, we're changing the list *inside* it, which is allowed.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q11 — sum of lengths

**Question.** What does this print?

```python
print(sum([len(w) for w in ["hi", "there"]]))
```

- A. `7`
- B. `2`
- C. `[2, 5]`
- D. `hithere`

**Answer: A.**

The comprehension gives `[2, 5]` and `sum` adds them: 7.

Run it and change it to see why:

```python
print(sum([len(w) for w in ["hi", "there"]]))
```

> [!failure] Why the others are wrong
> - **B:** That's the number of words; we sum their lengths.
> - **C:** `sum` adds the list up to one number.
> - **D:** `len` gives numbers, and `sum` adds numbers.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q12 — Mutable default argument

**Question.** What does this print?

```python
def f(x, acc=[]):
    acc.append(x)
    return acc

f(1)
print(f(2))
```

- A. `[2]`
- B. `[1]`
- C. `[1, 2]`
- D. `None`

**Answer: C.**

Default values are made once. Both calls share the same `acc` list, so it holds `[1, 2]`. The fix is `acc=None` and `if acc is None: acc = []`.

Run it and change it to see why:

```python
def f(x, acc=[]):
    acc.append(x)
    return acc

f(1)
print(f(2))
```

> [!failure] Why the others are wrong
> - **A:** The default list is created *once*, when the function is defined, and shared between calls.
> - **B:** The second call appends 2 to the same list.
> - **D:** `f` returns `acc`.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q13 — A missing return

**Question.** What does this print?

```python
def sign(n):
    if n > 0:
        return "pos"

print(sign(-1))
```

- A. It raises a `TypeError`
- B. `pos`
- C. `None`
- D. `neg`

**Answer: C.**

When no `return` runs, a function returns `None`.

Run it and change it to see why:

```python
def sign(n):
    if n > 0:
        return "pos"

print(sign(-1))
```

> [!failure] Why the others are wrong
> - **A:** Falling off the end of a function is fine; it returns `None`.
> - **B:** -1 isn't greater than 0, so the `return` never runs.
> - **D:** There's no code that makes `"neg"`.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q14 — Updating values in a loop

**Question.** What does this print?

```python
d = {"a": 1, "b": 2}
for k in d:
    d[k] *= 10
print(sum(d.values()))
```

- A. `30`
- B. `ab`
- C. `3`
- D. It raises a `RuntimeError`

**Answer: A.**

The loop makes the values 10 and 20, and their sum is 30.

Run it and change it to see why:

```python
d = {"a": 1, "b": 2}
for k in d:
    d[k] *= 10
print(sum(d.values()))
```

> [!failure] Why the others are wrong
> - **B:** `d.values()` are the numbers.
> - **C:** `d[k] *= 10` changes each value in the dictionary.
> - **D:** Changing *values* while looping is fine; adding or removing keys is what's not allowed.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q15 — Sorting a dictionary

**Question.** What does this print?

```python
print(sorted({"b": 1, "a": 2}))
```

- A. `['a', 'b']`
- B. `{'a': 2, 'b': 1}`
- C. `[('a', 2), ('b', 1)]`
- D. `[1, 2]`

**Answer: A.**

`sorted(d)` sorts the keys and returns them as a list: `['a', 'b']`.

Run it and change it to see why:

```python
print(sorted({"b": 1, "a": 2}))
```

> [!failure] Why the others are wrong
> - **B:** `sorted` always returns a list.
> - **C:** That would be `sorted(d.items())`.
> - **D:** Looping over (or sorting) a dict uses its *keys*.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q16 — Binary search needs…

**Question.** What must be true for binary search to work on a list?

- A. The list must contain only numbers
- B. The value must be in the list
- C. The list must already be sorted
- D. The list length must be a power of 2

**Answer: C.**

Binary search throws away half the list by comparing with the middle value. That only works if the list is in order.

> [!failure] Why the others are wrong
> - **A:** Binary search works on anything that can be compared, such as strings.
> - **B:** If it isn't there, the search simply ends and reports not found.
> - **D:** The midpoint is rounded down, so any length works.

Revise it in [[Lec_08-Searching and Sorting|Lecture 8: Searching and Sorting]].

## Q17 — Linear search

**Question.** What does this print?

```python
def find(lst, target):
    for i in range(len(lst)):
        if lst[i] == target:
            return i
    return -1

print(find([4, 2, 4], 4), find([1], 3))
```

- A. `0 -1`
- B. `0 None`
- C. `2 -1`
- D. `0 0`

**Answer: A.**

The function returns as soon as it finds a match (index 0), and returns -1 only after checking everything.

Run it and change it to see why:

```python
def find(lst, target):
    for i in range(len(lst)):
        if lst[i] == target:
            return i
    return -1

print(find([4, 2, 4], 4), find([1], 3))
```

> [!failure] Why the others are wrong
> - **B:** If the loop finishes, the function returns -1.
> - **C:** `return` leaves at the *first* match, index 0.
> - **D:** 3 isn't in `[1]`, so the loop ends without returning.

Revise it in [[Lec_08-Searching and Sorting|Lecture 8: Searching and Sorting]].

## Q18 — Class and instance attributes

**Question.** What does this print?

```python
class Dog:
    sound = "woof"

d = Dog()
e = Dog()
d.sound = "yap"
print(d.sound, e.sound)
```

- A. `yap woof`
- B. It raises a `AttributeError`
- C. `woof woof`
- D. `yap yap`

**Answer: A.**

Assigning `d.sound` gives `d` its own attribute. `e` has none, so it falls back to the class attribute `"woof"`.

Run it and change it to see why:

```python
class Dog:
    sound = "woof"

d = Dog()
e = Dog()
d.sound = "yap"
print(d.sound, e.sound)
```

> [!failure] Why the others are wrong
> - **B:** You can add attributes to an object at any time.
> - **C:** `d` now has its own `sound`, which wins over the class attribute.
> - **D:** `d.sound = ...` creates an attribute on `d` only; `e` still uses the class value.

Revise it in [[Lec_09-Classes|Lecture 9: Classes]].

## Q19 — Opening a file with 'w'

**Question.** `data.txt` already holds 10 lines. What does `open("data.txt", "w")` do?

- A. Raises an error because the file exists
- B. Empties the file, so writing starts from scratch
- C. Opens it for reading only
- D. Adds new writes to the end of the file

**Answer: B.**

Mode `"w"` truncates the file (deletes what was there) or creates it if it doesn't exist. Use `"a"` to add to the end.

> [!failure] Why the others are wrong
> - **A:** That's mode `"x"`.
> - **C:** That's mode `"r"`, the default.
> - **D:** That's mode `"a"` (append).

Revise it in [[Lec_10-Exceptions and File IO|Lecture 10: Exceptions and File IO]].

## Q20 — Returning from except

**Question.** What does this print?

```python
def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_div(6, 3), safe_div(1, 0))
```

- A. It raises a `ZeroDivisionError`
- B. `2.0 0`
- C. `2.0 None`
- D. `2 None`

**Answer: C.**

`6 / 3` is `2.0`. `1 / 0` raises ZeroDivisionError, which is caught, so the function returns `None`.

Run it and change it to see why:

```python
def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_div(6, 3), safe_div(1, 0))
```

> [!failure] Why the others are wrong
> - **A:** The error is caught by the `except`, which returns `None`.
> - **B:** The `except` returns `None`, not 0.
> - **D:** `/` always gives a float: 2.0.

Revise it in [[Lec_10-Exceptions and File IO|Lecture 10: Exceptions and File IO]].

## Q21 — A random dice roll

**Question.** Which expression gives a random whole number from 1 to 6, with 6 possible?

- A. `random.randrange(1, 6)`
- B. `random.random() * 6`
- C. `random.choice(range(6))`
- D. `random.randint(1, 6)`

**Answer: D.**

`randint(a, b)` includes both ends. `randrange(1, 7)` would also work.

> [!failure] Why the others are wrong
> - **A:** `randrange` excludes its stop value, like `range`, so it never gives 6.
> - **B:** `random()` gives a float between 0 and 1, so this is a float, not a whole number.
> - **C:** `range(6)` is 0 to 5.

Revise it in [[Lec_11-Modules and the Standard Library|Lecture 11: Modules and the Standard Library]].
