---
title: "Multiple-Choice Practice Paper 2"
label: "MCQ Practice 2"
topics: "Types, operators, loops, nested lists, scope, dictionaries and sets, sorting, classes"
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

# Multiple-Choice Practice Paper 2

> [!info] About this paper
> 22 multiple-choice questions in course order, written for this site because this year's exam may be multiple choice. They are not from an official paper. Every code answer was checked by running it in Python. Pick an answer to see whether it's right and why each option is right or wrong; after answering you can run the code yourself.

## Q1 — The type of a division

**Question.** What does this print?

```python
print(type(10 / 2))
```

- A. `<class 'number'>`
- B. `<class 'float'>`
- C. `<class 'int'>`
- D. `5`

**Answer: B.**

`10 / 2` is `5.0`, a float. Use `//` if you want an int.

Run it and change it to see why:

```python
print(type(10 / 2))
```

> [!failure] Why the others are wrong
> - **A:** Python has no `number` type; it's `int` or `float`.
> - **C:** `/` always gives a float, even when the answer is whole.
> - **D:** `type()` gives the type, not the value.

Revise it in [[Lec_01-Hello World|Lecture 1: Hello World]].

## Q2 — Chaining string methods

**Question.** What does this print?

```python
s = "hello world"
print(s.upper().count("O"))
```

- A. It raises a `AttributeError`
- B. `1`
- C. `0`
- D. `2`

**Answer: D.**

`s.upper()` is `"HELLO WORLD"`, which has 2 capital O's.

Run it and change it to see why:

```python
s = "hello world"
print(s.upper().count("O"))
```

> [!failure] Why the others are wrong
> - **A:** `upper()` returns a string, which has a `count` method.
> - **B:** There are two o's: in hell**o** and w**o**rld.
> - **C:** `upper()` runs first, so the string has capital O's to count.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q3 — Powers of powers

**Question.** What does this print?

```python
print(2 ** 3 ** 2)
```

- A. `64`
- B. `12`
- C. `36`
- D. `512`

**Answer: D.**

Exponents are evaluated right to left: `3 ** 2` is 9, then `2 ** 9` is 512.

Run it and change it to see why:

```python
print(2 ** 3 ** 2)
```

> [!failure] Why the others are wrong
> - **A:** `**` groups from the *right*: it's `2 ** (3 ** 2)`, not `(2 ** 3) ** 2`.
> - **B:** `**` is power: `3 ** 2` is 9, then `2 ** 9`.
> - **C:** `**` is power, not multiplication.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q4 — Slicing with a negative step

**Question.** What does this print?

```python
s = "abcdef"
print(s[::-2])
```

- A. `fedcba`
- B. `ace`
- C. `fdb`
- D. `eca`

**Answer: C.**

`[::-2]` starts at the last character and moves back 2 at a time: f, d, b.

Run it and change it to see why:

```python
s = "abcdef"
print(s[::-2])
```

> [!failure] Why the others are wrong
> - **A:** That's `s[::-1]`. A step of -2 skips every other character.
> - **B:** A negative step walks from the *end* of the string.
> - **D:** Walking backwards from the end starts at `f`.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q5 — Length of a string with \n

**Question.** What does this print?

```python
print(len("Hi\n"))
```

- A. It raises a `SyntaxError`
- B. `2`
- C. `3`
- D. `4`

**Answer: C.**

`"Hi\n"` has three characters: H, i and a newline.

Run it and change it to see why:

```python
print(len("Hi\n"))
```

> [!failure] Why the others are wrong
> - **A:** `\n` is a normal escape sequence inside a string.
> - **B:** The newline counts as a character.
> - **D:** `\n` is one character (a newline), even though it's written with two symbols.

Revise it in [[Lec_02-Numeric Values and Strings|Lecture 2: Numeric Values and Strings]].

## Q6 — continue in a while loop

**Question.** What does this print?

```python
i = 0
total = 0
while i < 5:
    i += 1
    if i == 3:
        continue
    total += i
print(total)
```

- A. `12`
- B. `15`
- C. `10`
- D. `3`

**Answer: A.**

`i` takes 1, 2, 3, 4, 5. When it's 3, `continue` jumps back to the condition, skipping `total += i`. So the total is 1 + 2 + 4 + 5 = 12.

Run it and change it to see why:

```python
i = 0
total = 0
while i < 5:
    i += 1
    if i == 3:
        continue
    total += i
print(total)
```

> [!failure] Why the others are wrong
> - **B:** `continue` skips the rest of the body when `i` is 3, so 3 isn't added.
> - **C:** `i` goes up to 5 and 5 is added: 1 + 2 + 4 + 5.
> - **D:** `continue` skips one round; `break` would stop the loop.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q7 — while True with break

**Question.** What does this print?

```python
n = 0
while True:
    n += 2
    if n > 7:
        break
print(n)
```

- A. `10`
- B. `6`
- C. `7`
- D. `8`

**Answer: D.**

`n` goes 2, 4, 6, 8. At 8 the test `n > 7` is true and `break` leaves the loop.

Run it and change it to see why:

```python
n = 0
while True:
    n += 2
    if n > 7:
        break
print(n)
```

> [!failure] Why the others are wrong
> - **A:** `break` stops the loop straight away at 8.
> - **B:** At 6 the test `6 > 7` is false, so the loop goes round again.
> - **C:** `n` goes up in 2s from 0, so it's always even.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q8 — Truthiness

**Question.** What does this print?

```python
print(bool(""), bool("0"), bool(0))
```

- A. `True True False`
- B. `False True False`
- C. `False True True`
- D. `False False False`

**Answer: B.**

Empty strings and the number 0 are falsy. `"0"` is a string with one character in it, so it's truthy.

Run it and change it to see why:

```python
print(bool(""), bool("0"), bool(0))
```

> [!failure] Why the others are wrong
> - **A:** The empty string `""` is falsy.
> - **C:** The number 0 is falsy.
> - **D:** `"0"` is a non-empty string, and every non-empty string is truthy.

Revise it in [[Lec_03-Conditions and While Loops|Lecture 3: Conditions and While Loops]].

## Q9 — What .sort() returns

**Question.** What does this print?

```python
x = [3, 1, 2].sort()
print(x)
```

- A. `None`
- B. `[1, 2, 3]`
- C. It raises a `AttributeError`
- D. `[3, 1, 2]`

**Answer: A.**

`list.sort()` changes the list in place and returns `None`, so `x` is `None`. This is a classic bug: use `sorted(...)` when you need the result.

Run it and change it to see why:

```python
x = [3, 1, 2].sort()
print(x)
```

> [!failure] Why the others are wrong
> - **B:** `.sort()` sorts the list in place and returns `None`. `sorted([3, 1, 2])` returns the new list.
> - **C:** Lists do have a `sort` method.
> - **D:** `x` isn't the list at all; it's what `.sort()` returned.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q10 — Slices and negative indexes

**Question.** What does this print?

```python
lst = [1, 2, 3, 4, 5]
print(lst[1:-1], lst[-2])
```

- A. `[2, 3, 4] 4`
- B. `[2, 3, 4] 2`
- C. `[2, 3, 4, 5] 4`
- D. `[1, 2, 3, 4] 4`

**Answer: A.**

`lst[1:-1]` drops the first and last items: `[2, 3, 4]`. `lst[-2]` is the second from the end: 4.

Run it and change it to see why:

```python
lst = [1, 2, 3, 4, 5]
print(lst[1:-1], lst[-2])
```

> [!failure] Why the others are wrong
> - **B:** `lst[-2]` is the second-to-last item.
> - **C:** The stop index -1 (the last item) is excluded.
> - **D:** The slice starts at index 1, which is the value 2.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q11 — Nested loop count

**Question.** What does this print?

```python
total = 0
for i in range(1, 4):
    for j in range(i):
        total += 1
print(total)
```

- A. `9`
- B. `10`
- C. `3`
- D. `6`

**Answer: D.**

For `i` = 1, 2, 3 the inner loop runs 1, 2 and 3 times: 6 in total.

Run it and change it to see why:

```python
total = 0
for i in range(1, 4):
    for j in range(i):
        total += 1
print(total)
```

> [!failure] Why the others are wrong
> - **A:** The inner loop runs `i` times, not 3 times every round.
> - **B:** `range(1, 4)` is 1, 2, 3, so the total is 1 + 2 + 3.
> - **C:** The inner loop runs more than once for i = 2 and i = 3.

Revise it in [[Lec_04-Lists, For Loops and Ranges|Lecture 4: Lists, For Loops and Ranges]].

## Q12 — Swapping with tuples

**Question.** What does this print?

```python
a, b = 1, 2
a, b = b, a + b
print(a, b)
```

- A. `2 4`
- B. `2 3`
- C. `1 3`
- D. `2 3 1`

**Answer: B.**

Python evaluates `b, a + b` as `(2, 3)` using the old values, then assigns: `a = 2`, `b = 3`.

Run it and change it to see why:

```python
a, b = 1, 2
a, b = b, a + b
print(a, b)
```

> [!failure] Why the others are wrong
> - **A:** The right-hand side is worked out *first*, using the old `a` (1).
> - **C:** `a` gets the old `b`, which is 2.
> - **D:** Two names, two values: `a, b = ...` unpacks a pair.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q13 — A grid built with a comprehension

**Question.** What does this print?

```python
grid = [[0] * 3 for _ in range(2)]
grid[0][1] = 5
print(grid)
```

- A. `[[5, 0, 0], [0, 0, 0]]`
- B. `[[0, 5, 0], [0, 0, 0]]`
- C. `[[0, 5, 0], [0, 5, 0]]`
- D. `[[0, 0, 0], [0, 5, 0]]`

**Answer: B.**

The comprehension makes a new `[0, 0, 0]` list for each row, so only row 0 changes. With `[[0] * 3] * 2` both rows would be one shared list.

Run it and change it to see why:

```python
grid = [[0] * 3 for _ in range(2)]
grid[0][1] = 5
print(grid)
```

> [!failure] Why the others are wrong
> - **A:** `[0][1]` is row 0, column 1: the middle.
> - **C:** That's the bug you get with `[[0] * 3] * 2`, where both rows are the same list. The comprehension builds a fresh row each time.
> - **D:** The first index picks the row: row 0.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q14 — enumerate

**Question.** What does this print?

```python
print([(i, c) for i, c in enumerate("hi")])
```

- A. `[(0, 'h'), (1, 'i')]`
- B. `[('h', 0), ('i', 1)]`
- C. `[(1, 'h'), (2, 'i')]`
- D. `['h', 'i']`

**Answer: A.**

`enumerate("hi")` yields `(0, 'h')` and `(1, 'i')`.

Run it and change it to see why:

```python
print([(i, c) for i, c in enumerate("hi")])
```

> [!failure] Why the others are wrong
> - **B:** `enumerate` gives (index, item), index first.
> - **C:** `enumerate` counts from 0 unless you pass `start=1`.
> - **D:** Each element is a pair `(i, c)`.

Revise it in [[Lec_05-List Comprehension and Tuples|Lecture 5: List Comprehension and Tuples]].

## Q15 — Local and global x

**Question.** What does this print?

```python
x = 10

def f():
    x = 5
    return x * 2

print(f(), x)
```

- A. It raises a `UnboundLocalError`
- B. `10 5`
- C. `10 10`
- D. `20 10`

**Answer: C.**

Inside `f`, `x = 5` is a local variable, so `f()` returns 10. Outside, the global `x` is untouched at 10.

Run it and change it to see why:

```python
x = 10

def f():
    x = 5
    return x * 2

print(f(), x)
```

> [!failure] Why the others are wrong
> - **A:** `f` assigns `x` before reading it, so there's no problem.
> - **B:** `x = 5` inside `f` makes a new local variable; the global `x` stays 10.
> - **D:** Inside `f`, `x` is the local 5, so `f()` returns 10.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q16 — A function that changes a list

**Question.** What does this print?

```python
def f(lst):
    lst.append(4)

a = [1]
f(a)
print(a)
```

- A. `[1, 4]`
- B. `[1]`
- C. `None`
- D. `[4]`

**Answer: A.**

Passing a list to a function passes the same list. `append` mutates it, so `a` becomes `[1, 4]`. (Re-assigning `lst = ...` inside the function would *not* change `a`.)

Run it and change it to see why:

```python
def f(lst):
    lst.append(4)

a = [1]
f(a)
print(a)
```

> [!failure] Why the others are wrong
> - **B:** `lst` and `a` are the same list object, and `append` changes it in place.
> - **C:** We print `a`, not the result of `f`.
> - **D:** `append` adds to the end; it doesn't replace.

Revise it in [[Lec_06-Functions|Lecture 6: Functions]].

## Q17 — Counting words

**Question.** What does this print?

```python
d = {}
for w in "a b a c a".split():
    d[w] = d.get(w, 0) + 1
print(d["a"], len(d))
```

- A. `3 3`
- B. It raises a `KeyError`
- C. `3 5`
- D. `1 3`

**Answer: A.**

The counter ends as `{'a': 3, 'b': 1, 'c': 1}`: 'a' was seen 3 times and there are 3 keys.

Run it and change it to see why:

```python
d = {}
for w in "a b a c a".split():
    d[w] = d.get(w, 0) + 1
print(d["a"], len(d))
```

> [!failure] Why the others are wrong
> - **B:** `d.get(w, 0)` returns 0 for a word not seen yet.
> - **C:** `len(d)` counts *keys*, and there are only 3 different words.
> - **D:** Each `a` adds 1 to the count already stored.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q18 — Set operations

**Question.** What does this print?

```python
s = {1, 2, 3}
t = {2, 3, 4}
print(s & t, s - t)
```

- A. `{2, 3} {4}`
- B. `{2, 3} {1}`
- C. It raises a `TypeError`
- D. `{1, 2, 3, 4} {1}`

**Answer: B.**

`s & t` keeps what's in both: `{2, 3}`. `s - t` keeps what's in `s` only: `{1}`.

Run it and change it to see why:

```python
s = {1, 2, 3}
t = {2, 3, 4}
print(s & t, s - t)
```

> [!failure] Why the others are wrong
> - **A:** `s - t` is what's in `s` but not in `t`.
> - **C:** Sets support `&`, `|` and `-`.
> - **D:** `&` is the *intersection* (in both); `|` is the union.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q19 — A missing key

**Question.** What happens?

```python
d = {"x": 1}
print(d["y"])
```

- A. `0`
- B. It raises a `KeyError`
- C. `None`
- D. It raises a `IndexError`

**Answer: B.**

Reading a key that doesn't exist with `d[key]` raises `KeyError`. Use `d.get(key)` or check `if key in d` first.

Run it and change it to see why:

```python
d = {"x": 1}
print(d["y"])
```

> [!failure] Why the others are wrong
> - **A:** There's no default; the key just isn't there.
> - **C:** Square brackets don't return `None` for a missing key; `d.get("y")` would.
> - **D:** Dictionaries raise `KeyError`; `IndexError` is for lists and strings.

Revise it in [[Lec_07-Dictionaries and Sets|Lecture 7: Dictionaries and Sets]].

## Q20 — One bubble sort pass

**Question.** This is one pass of bubble sort. What does it print?

```python
lst = [4, 1, 3, 2]
for i in range(len(lst) - 1):
    if lst[i] > lst[i + 1]:
        lst[i], lst[i + 1] = lst[i + 1], lst[i]
print(lst)
```

- A. `[1, 2, 3, 4]`
- B. `[1, 4, 3, 2]`
- C. `[1, 3, 2, 4]`
- D. `[4, 3, 2, 1]`

**Answer: C.**

4 bubbles right: [1, 4, 3, 2] → [1, 3, 4, 2] → [1, 3, 2, 4]. After one pass the largest value is in place; 3 and 2 still need another pass.

Run it and change it to see why:

```python
lst = [4, 1, 3, 2]
for i in range(len(lst) - 1):
    if lst[i] > lst[i + 1]:
        lst[i], lst[i + 1] = lst[i + 1], lst[i]
print(lst)
```

> [!failure] Why the others are wrong
> - **A:** One pass isn't enough to sort this list; it only guarantees the largest is at the end.
> - **B:** The pass keeps going after the first swap, carrying 4 to the end.
> - **D:** Bubble sort swaps when the left item is *bigger*, so it sorts ascending.

Revise it in [[Lec_08-Searching and Sorting|Lecture 8: Searching and Sorting]].

## Q21 — __str__

**Question.** What does this print?

```python
class Person:
    def __init__(self, name):
        self.name = name

    def __str__(self):
        return "Person(" + self.name + ")"

print(Person("Ann"))
```

- A. It raises a `TypeError`
- B. `Ann`
- C. `<__main__.Person object>`
- D. `Person(Ann)`

**Answer: D.**

`print(obj)` calls `obj.__str__()`, which returns `"Person(Ann)"`.

Run it and change it to see why:

```python
class Person:
    def __init__(self, name):
        self.name = name

    def __str__(self):
        return "Person(" + self.name + ")"

print(Person("Ann"))
```

> [!failure] Why the others are wrong
> - **A:** `__str__` returns a string, as it must.
> - **B:** `print` uses `__str__`, which wraps the name.
> - **C:** That's the default you'd see *without* a `__str__` method.

Revise it in [[Lec_09-Classes|Lecture 9: Classes]].

## Q22 — Which except runs?

**Question.** What does this print?

```python
try:
    print(10 / 0)
except ZeroDivisionError:
    print("zero")
except Exception:
    print("other")
```

- A. `inf`
- B. `zero other`
- C. `zero`
- D. `other`

**Answer: C.**

`10 / 0` raises ZeroDivisionError. The first matching `except` handles it and the others are skipped.

Run it and change it to see why:

```python
try:
    print(10 / 0)
except ZeroDivisionError:
    print("zero")
except Exception:
    print("other")
```

> [!failure] Why the others are wrong
> - **A:** Dividing by zero raises an error in Python; it doesn't give infinity.
> - **B:** Only one `except` block runs.
> - **D:** Python uses the *first* `except` that matches, and ZeroDivisionError matches first.

Revise it in [[Lec_10-Exceptions and File IO|Lecture 10: Exceptions and File IO]].
