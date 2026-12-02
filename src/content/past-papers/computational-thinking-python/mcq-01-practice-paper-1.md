---
title: "Multiple-Choice Practice Paper 1"
label: "MCQ Practice 1"
topics: "Printing, strings, loops, lists, functions, dictionaries, classes, exceptions"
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

# Multiple-Choice Practice Paper 1

> [!info] About this paper
> 22 multiple-choice questions in course order, written for this site because this year's exam may be multiple choice. They are not from an official paper. Every code answer was checked by running it in Python. Pick an answer to see whether it's right and why each option is right or wrong; after answering you can run the code yourself.

## Q1 — print with sep and end

**Question.** What does this print?

```python
print("Hi", "there", sep="-", end="!")
```

- A. `Hi there!`
- B. `Hi-there`
- C. `Hi-there!`
- D. `Hi-there-!`

**Answer: C.**

`sep` is what goes between the printed items (default a space) and `end` is what goes after the last one (default a newline).

Run it and change it to see why:

```python
print("Hi", "there", sep="-", end="!")
```

> [!failure] Why the others are wrong
> - **A:** `sep` replaces the space between the items, so there is no space.
> - **B:** `end="!"` replaces the newline at the end with `!`.
> - **D:** `sep` only goes *between* items; `end` is added once, straight after the last one.

Revise it in [[Lec_01-Hello World|Lecture 1: Hello World]].

## Q2 — Three kinds of division

**Question.** What does this print?

```python
print(7 // 2, 7 % 2, 7 / 2)
```

- A. `3 1 3.5`
- B. `3.5 1 3.5`
- C. `3 1 3`
- D. `4 1 3.5`

**Answer: A.**

`7 // 2` is 3 (floor division), `7 % 2` is 1 (the remainder) and `7 / 2` is 3.5 (true division always gives a float).

Run it and change it to see why:

```python
print(7 // 2, 7 % 2, 7 / 2)
```

> [!failure] Why the others are wrong
> - **B:** `//` is floor division: it drops the fractional part.
> - **C:** `/` always gives a float in Python 3, even for whole numbers.
> - **D:** `//` rounds *down*, not to the nearest whole number.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q3 — Slicing and negative indexes

**Question.** What does this print?

```python
s = "Python"
print(s[1:4], s[-1])
```

- A. `Pyt n`
- B. `ytho n`
- C. `yth n`
- D. `yth P`

**Answer: C.**

`s[1:4]` takes indexes 1, 2 and 3 (`y`, `t`, `h`); the stop index is excluded. `s[-1]` counts from the end, so it's `n`.

Run it and change it to see why:

```python
s = "Python"
print(s[1:4], s[-1])
```

> [!failure] Why the others are wrong
> - **A:** Indexes start at 0, so index 1 is `y`, not `P`.
> - **B:** The stop index 4 is *not* included, so the slice is indexes 1, 2, 3.
> - **D:** `s[-1]` is the *last* character, not the first.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q4 — Adding strings and numbers

**Question.** What does this print?

```python
print("3" + "4", 3 + 4)
```

- A. It raises a `TypeError`
- B. `34 34`
- C. `7 7`
- D. `34 7`

**Answer: D.**

`+` on two strings concatenates them (`"34"`); on two integers it adds them (7). Mixing a str and an int with `+` would be the TypeError.

Run it and change it to see why:

```python
print("3" + "4", 3 + 4)
```

> [!failure] Why the others are wrong
> - **A:** Both `+` operations have matching types (str + str, int + int), so nothing fails.
> - **B:** `3 + 4` adds two integers.
> - **C:** `"3" + "4"` joins two strings; it doesn't do arithmetic.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q5 — Multiplying a string

**Question.** What does this print?

```python
print(int("12") * 2, "12" * 2)
```

- A. `24 1212`
- B. It raises a `TypeError`
- C. `1212 1212`
- D. `24 24`

**Answer: A.**

`int("12") * 2` is the number 24. `"12" * 2` repeats the string: `"1212"`.

Run it and change it to see why:

```python
print(int("12") * 2, "12" * 2)
```

> [!failure] Why the others are wrong
> - **B:** `str * int` is allowed: it repeats the string.
> - **C:** `int("12")` turns the text into the number 12 first.
> - **D:** `"12" * 2` is still a string: it repeats it.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q6 — Halving in a while loop

**Question.** What does this print?

```python
i = 10
count = 0
while i > 1:
    i //= 2
    count += 1
print(count)
```

- A. `2`
- B. `3`
- C. `4`
- D. `5`

**Answer: B.**

`i` goes 10 → 5 → 2 → 1, so the body runs 3 times. Then `1 > 1` is false and the loop ends.

Run it and change it to see why:

```python
i = 10
count = 0
while i > 1:
    i //= 2
    count += 1
print(count)
```

> [!failure] Why the others are wrong
> - **A:** Three halvings are needed: 10 → 5, 5 → 2, 2 → 1.
> - **C:** Trace it: 10 → 5 → 2 → 1. After `i` reaches 1 the condition `i > 1` is false.
> - **D:** The loop stops as soon as `i` is 1, it never reaches 0.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q7 — if, then if/elif

**Question.** What does this print?

```python
x = 15
if x > 10:
    print("A", end="")
if x > 5:
    print("B", end="")
elif x > 0:
    print("C", end="")
```

- A. `A`
- B. `B`
- C. `AB`
- D. `ABC`

**Answer: C.**

There are two separate decisions. The first `if` prints A. The second `if x > 5` is also true, so B prints and its `elif` is skipped.

Run it and change it to see why:

```python
x = 15
if x > 10:
    print("A", end="")
if x > 5:
    print("B", end="")
elif x > 0:
    print("C", end="")
```

> [!failure] Why the others are wrong
> - **A:** The second `if` starts a new, independent check, so it runs too.
> - **B:** The first `if` is separate and `15 > 10` is true.
> - **D:** `elif` only runs when the `if` just above it was false.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q8 — and, or, not

**Question.** What does this print?

```python
print(not (3 > 2 and 2 > 3) or False)
```

- A. `False`
- B. `True`
- C. It raises a `SyntaxError`
- D. `None`

**Answer: B.**

`3 > 2 and 2 > 3` is `True and False`, which is False. `not False` is True, and `True or False` is True.

Run it and change it to see why:

```python
print(not (3 > 2 and 2 > 3) or False)
```

> [!failure] Why the others are wrong
> - **A:** `3 > 2 and 2 > 3` is False, and `not False` is True.
> - **C:** `not`, `and` and `or` can be combined like this.
> - **D:** Comparisons and `not` always give `True` or `False`.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q9 — append a list

**Question.** What does this print?

```python
lst = [1, 2, 3]
lst.append([4, 5])
print(len(lst))
```

- A. `5`
- B. It raises a `TypeError`
- C. `3`
- D. `4`

**Answer: D.**

`append([4, 5])` adds one item, the list `[4, 5]`, so `lst` is `[1, 2, 3, [4, 5]]` with length 4.

Run it and change it to see why:

```python
lst = [1, 2, 3]
lst.append([4, 5])
print(len(lst))
```

> [!failure] Why the others are wrong
> - **A:** `append` adds its argument as *one* item, here a whole list. `extend` would add 4 and 5 separately.
> - **B:** Lists can hold any values, including other lists.
> - **C:** `append` changes the list in place, so its length grows.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q10 — range with a negative step

**Question.** What does this print?

```python
for i in range(10, 0, -3):
    print(i, end=" ")
```

- A. `10 7 4`
- B. `10 7 4 1`
- C. `10 7 4 1 -2`
- D. `9 6 3`

**Answer: B.**

Counting down from 10 in steps of 3 gives 10, 7, 4, 1. The next value, -2, would pass the stop value 0, so it's left out.

Run it and change it to see why:

```python
for i in range(10, 0, -3):
    print(i, end=" ")
```

> [!failure] Why the others are wrong
> - **A:** 1 is still greater than the stop value 0, so it's included.
> - **C:** The stop value 0 is never reached or passed; -2 is beyond it.
> - **D:** `range` starts *at* its start value, 10.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q11 — Two names, one list

**Question.** What does this print?

```python
a = [1, 2, 3]
b = a
b[0] = 99
print(a)
```

- A. It raises a `TypeError`
- B. `[1, 2, 3]`
- C. `[99]`
- D. `[99, 2, 3]`

**Answer: D.**

`b = a` makes `b` another name for the *same* list, so changing `b[0]` changes what `a` shows. Use `a[:]` or `a.copy()` for a real copy.

Run it and change it to see why:

```python
a = [1, 2, 3]
b = a
b[0] = 99
print(a)
```

> [!failure] Why the others are wrong
> - **A:** Lists are mutable, so assigning to an index is fine.
> - **B:** `b = a` doesn't copy the list: both names point at the same list.
> - **C:** Only index 0 is replaced; the other items stay.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q12 — List comprehension with a filter

**Question.** What does this print?

```python
print([x * x for x in range(6) if x % 2 == 0])
```

- A. `[0, 4, 16, 36]`
- B. `[4, 16]`
- C. `[0, 4, 16]`
- D. `[1, 9, 25]`

**Answer: C.**

`range(6)` is 0 to 5. The even ones are 0, 2, 4, and their squares are 0, 4, 16.

Run it and change it to see why:

```python
print([x * x for x in range(6) if x % 2 == 0])
```

> [!failure] Why the others are wrong
> - **A:** `range(6)` stops at 5, so 6 is never used.
> - **B:** 0 is even too, and `0 * 0` is 0.
> - **D:** The filter keeps *even* `x`, where `x % 2 == 0`.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q13 — Changing a tuple

**Question.** What happens?

```python
t = (1, 2, 3)
t[0] = 5
print(t)
```

- A. It raises a `TypeError`
- B. `(5, 2, 3)`
- C. `(1, 2, 3)`
- D. It raises a `IndexError`

**Answer: A.**

Tuples are immutable, so `t[0] = 5` raises `TypeError: 'tuple' object does not support item assignment`.

Run it and change it to see why:

```python
t = (1, 2, 3)
t[0] = 5
print(t)
```

> [!failure] Why the others are wrong
> - **B:** Tuples are immutable: you can't assign to an index.
> - **C:** Python doesn't silently ignore the assignment; it raises an error.
> - **D:** Index 0 exists; the problem is changing it at all.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q14 — Changing a parameter

**Question.** What does this print?

```python
def add_one(n):
    n = n + 1

n = 5
add_one(n)
print(n)
```

- A. `5`
- B. `None`
- C. It raises a `NameError`
- D. `6`

**Answer: A.**

The function changes its own local `n` and returns nothing. The global `n` is still 5. To change it you'd write `n = add_one(n)` with a `return`.

Run it and change it to see why:

```python
def add_one(n):
    n = n + 1

n = 5
add_one(n)
print(n)
```

> [!failure] Why the others are wrong
> - **B:** `print(n)` prints the outer variable, which is still 5. The function's (missing) return value is never printed.
> - **C:** `n` is defined before it's printed.
> - **D:** Inside the function `n` is a separate local variable; the outer `n` isn't touched.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q15 — Default parameter values

**Question.** What does this print?

```python
def f(a, b=2):
    return a * b

print(f(3), f(3, 3))
```

- A. `3 9`
- B. `6 9`
- C. It raises a `TypeError`
- D. `6 6`

**Answer: B.**

`f(3)` uses the default `b = 2`, giving 6. `f(3, 3)` passes `b = 3`, giving 9.

Run it and change it to see why:

```python
def f(a, b=2):
    return a * b

print(f(3), f(3, 3))
```

> [!failure] Why the others are wrong
> - **A:** When `b` isn't given it takes its default, 2.
> - **C:** `f(3)` is fine because `b` has a default.
> - **D:** A passed value overrides the default.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q16 — print versus return

**Question.** What does this print?

```python
def double(x):
    print(x * 2, end=" ")

r = double(3)
print(r)
```

- A. `6 6`
- B. `None`
- C. `6 None`
- D. `6`

**Answer: C.**

Calling `double(3)` prints 6. With no `return`, the function gives back `None`, so `print(r)` shows `None`.

Run it and change it to see why:

```python
def double(x):
    print(x * 2, end=" ")

r = double(3)
print(r)
```

> [!failure] Why the others are wrong
> - **A:** `double` prints but has no `return`, so `r` is `None`.
> - **B:** The call `double(3)` still prints 6 first.
> - **D:** The second `print(r)` prints `None`.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q17 — Updating a dictionary

**Question.** What does this print?

```python
d = {"a": 1, "b": 2}
d["a"] += 5
d["c"] = d.get("z", 0)
print(d)
```

- A. `{'a': 6, 'b': 2}`
- B. `{'a': 6, 'b': 2, 'c': 0}`
- C. It raises a `KeyError`
- D. `{'a': 5, 'b': 2, 'c': 0}`

**Answer: B.**

`d["a"]` becomes 6. `d.get("z", 0)` returns 0 because `"z"` isn't a key, and that 0 is stored under the new key `"c"`.

Run it and change it to see why:

```python
d = {"a": 1, "b": 2}
d["a"] += 5
d["c"] = d.get("z", 0)
print(d)
```

> [!failure] Why the others are wrong
> - **A:** Assigning to a new key `d["c"]` adds it.
> - **C:** `.get("z", 0)` returns the default 0 instead of failing on a missing key.
> - **D:** `+= 5` adds to the old value 1.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q18 — A set of letters

**Question.** What does this print?

```python
print(len(set("banana")))
```

- A. `3`
- B. `6`
- C. `1`
- D. `2`

**Answer: A.**

`set("banana")` is `{'b', 'a', 'n'}`: duplicates are dropped, leaving 3 items.

Run it and change it to see why:

```python
print(len(set("banana")))
```

> [!failure] Why the others are wrong
> - **B:** A set keeps each value only once.
> - **C:** `set("banana")` makes a set of the *letters*, not one item.
> - **D:** There are three different letters: b, a and n.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q19 — Binary search steps

**Question.** Binary search looks for a value in a **sorted** list of 1,000 numbers. At most about how many elements does it need to look at?

- A. About 500
- B. About 100
- C. 1,000
- D. About 10

**Answer: D.**

Each step halves the part of the list still to search: 1,000 → 500 → 250 → … → 1 takes about 10 steps (2¹⁰ = 1,024). That's why binary search is O(log n).

> [!failure] Why the others are wrong
> - **A:** That's the *average* for linear search, which checks items one by one.
> - **B:** Halving 1,000 reaches 1 after about 10 steps, since 2¹⁰ = 1,024.
> - **C:** That's the worst case for linear search. Binary search halves the range each step.

Revise it in [[Lec_08-Searching and Sorting|Lecture 8: Searching and Sorting]].

## Q20 — Methods that return self

**Question.** What does this print?

```python
class Counter:
    def __init__(self):
        self.n = 0

    def add(self):
        self.n += 1
        return self

c = Counter()
c.add().add()
print(c.n)
```

- A. It raises a `AttributeError`
- B. `2`
- C. `1`
- D. `0`

**Answer: B.**

`c.add()` adds 1 and returns `c` itself, so `.add()` is called on `c` again. `c.n` ends at 2.

Run it and change it to see why:

```python
class Counter:
    def __init__(self):
        self.n = 0

    def add(self):
        self.n += 1
        return self

c = Counter()
c.add().add()
print(c.n)
```

> [!failure] Why the others are wrong
> - **A:** `add` returns `self`, a Counter, which does have an `add` method.
> - **C:** `add` returns the same object, so the second `.add()` runs on `c` too.
> - **D:** Each call to `add` changes `self.n`, which is `c.n`.

Revise it in [[Lec_09-Classes|Lecture 9: Classes]].

## Q21 — try, except, finally

**Question.** What does this print?

```python
try:
    x = int("3.5")
    print("A", end="")
except ValueError:
    print("B", end="")
finally:
    print("C", end="")
```

- A. `3AC`
- B. `B`
- C. `AC`
- D. `BC`

**Answer: D.**

`int("3.5")` raises ValueError, so the rest of the `try` is skipped and the `except` prints B. `finally` runs no matter what and prints C. (`int(float("3.5"))` would work.)

Run it and change it to see why:

```python
try:
    x = int("3.5")
    print("A", end="")
except ValueError:
    print("B", end="")
finally:
    print("C", end="")
```

> [!failure] Why the others are wrong
> - **A:** The error happens before `print("A")`, and the value is never printed.
> - **B:** `finally` always runs, error or not.
> - **C:** `int("3.5")` fails: `int` can't read text with a decimal point.

Revise it in [[Lec_10-Exceptions and File IO|Lecture 10: Exceptions and File IO]].

## Q22 — floor and round

**Question.** What does this print?

```python
import math
print(math.floor(-2.5), round(2.5))
```

- A. `-3 2`
- B. `-3 3`
- C. `-2 2`
- D. `-2 3`

**Answer: A.**

`math.floor` always rounds down (towards minus infinity): -2.5 → -3. `round` uses banker's rounding for exact halves: 2.5 → 2 (and 3.5 → 4).

Run it and change it to see why:

```python
import math
print(math.floor(-2.5), round(2.5))
```

> [!failure] Why the others are wrong
> - **B:** Python's `round` sends exact halves to the nearest *even* number, so `round(2.5)` is 2.
> - **C:** `floor(-2.5)` is -3: down means more negative.
> - **D:** `floor` rounds *down*, towards minus infinity, so -2.5 goes to -3.

Revise it in [[Lec_11-Modules and the Standard Library|Lecture 11: Modules and the Standard Library]].
