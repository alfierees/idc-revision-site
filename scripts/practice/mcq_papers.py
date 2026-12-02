"""Multiple-choice practice papers for Computational Thinking & Python.

Writes src/content/past-papers/computational-thinking-python/mcq-0N-*.md.
For every question with `code` and no `ans`, the correct option is the code's
real output (or the error it raises), worked out by running it here, so the key
can't drift from Python. Options are shuffled with a fixed seed so the key is
spread over A to D. Run: `python3 scripts/practice/mcq_papers.py`.
"""

import os
import random
import subprocess
import sys
import textwrap

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "content", "past-papers",
                    "computational-thinking-python")

LECTURES = {
    1: "Lec_01-Hello World", 2: "Lec_02-Numeric Values and Strings", 3: "Lec_03-Conditions and While Loops",
    4: "Lec_04-Lists, For Loops and Ranges", 5: "Lec_05-List Comprehension and Tuples", 6: "Lec_06-Functions",
    7: "Lec_07-Dictionaries and Sets", 8: "Lec_08-Searching and Sorting", 9: "Lec_09-Classes",
    10: "Lec_10-Exceptions and File IO", 11: "Lec_11-Modules and the Standard Library",
}


def run(code):
    r = subprocess.run([sys.executable, "-I", "-c", code], capture_output=True, text=True, timeout=10)
    if r.returncode != 0:
        err = r.stderr.strip().splitlines()[-1].split(":")[0]
        return f"It raises a `{err}`"
    out = r.stdout.rstrip()
    assert "\n" not in out, f"multi-line output: {out!r}\n{code}"
    return f"`{out}`"


def Q(title, lec, q, wrong, why, code=None, ans=None):
    return dict(title=title, lec=lec, q=q, code=code, ans=ans, wrong=wrong, why=why)


def out(s):
    """An output option: shown as code."""
    return f"`{s}`"


def err(name):
    return f"It raises a `{name}`"


PAPERS = [
    dict(slug="mcq-01-practice-paper-1", n=1, topics="Printing, strings, loops, lists, functions, dictionaries, classes, exceptions", qs=[
        Q("print with sep and end", 1, "What does this print?", code="""
            print("Hi", "there", sep="-", end="!")
          """, wrong=[(out("Hi there!"), "`sep` replaces the space between the items, so there is no space."),
                      (out("Hi-there"), "`end=\"!\"` replaces the newline at the end with `!`."),
                      (out("Hi-there-!"), "`sep` only goes *between* items; `end` is added once, straight after the last one.")],
          why="`sep` is what goes between the printed items (default a space) and `end` is what goes after the last one (default a newline)."),
        Q("Three kinds of division", 2, "What does this print?", code="""
            print(7 // 2, 7 % 2, 7 / 2)
          """, wrong=[(out("3.5 1 3.5"), "`//` is floor division: it drops the fractional part."),
                      (out("3 1 3"), "`/` always gives a float in Python 3, even for whole numbers."),
                      (out("4 1 3.5"), "`//` rounds *down*, not to the nearest whole number.")],
          why="`7 // 2` is 3 (floor division), `7 % 2` is 1 (the remainder) and `7 / 2` is 3.5 (true division always gives a float)."),
        Q("Slicing and negative indexes", 2, "What does this print?", code="""
            s = "Python"
            print(s[1:4], s[-1])
          """, wrong=[(out("ytho n"), "The stop index 4 is *not* included, so the slice is indexes 1, 2, 3."),
                      (out("Pyt n"), "Indexes start at 0, so index 1 is `y`, not `P`."),
                      (out("yth P"), "`s[-1]` is the *last* character, not the first.")],
          why="`s[1:4]` takes indexes 1, 2 and 3 (`y`, `t`, `h`); the stop index is excluded. `s[-1]` counts from the end, so it's `n`."),
        Q("Adding strings and numbers", 2, "What does this print?", code="""
            print("3" + "4", 3 + 4)
          """, wrong=[(out("7 7"), "`\"3\" + \"4\"` joins two strings; it doesn't do arithmetic."),
                      (out("34 34"), "`3 + 4` adds two integers."),
                      (err("TypeError"), "Both `+` operations have matching types (str + str, int + int), so nothing fails.")],
          why="`+` on two strings concatenates them (`\"34\"`); on two integers it adds them (7). Mixing a str and an int with `+` would be the TypeError."),
        Q("Multiplying a string", 2, "What does this print?", code="""
            print(int("12") * 2, "12" * 2)
          """, wrong=[(out("24 24"), "`\"12\" * 2` is still a string: it repeats it."),
                      (out("1212 1212"), "`int(\"12\")` turns the text into the number 12 first."),
                      (err("TypeError"), "`str * int` is allowed: it repeats the string.")],
          why="`int(\"12\") * 2` is the number 24. `\"12\" * 2` repeats the string: `\"1212\"`."),
        Q("Halving in a while loop", 3, "What does this print?", code="""
            i = 10
            count = 0
            while i > 1:
                i //= 2
                count += 1
            print(count)
          """, wrong=[(out("4"), "Trace it: 10 → 5 → 2 → 1. After `i` reaches 1 the condition `i > 1` is false."),
                      (out("5"), "The loop stops as soon as `i` is 1, it never reaches 0."),
                      (out("2"), "Three halvings are needed: 10 → 5, 5 → 2, 2 → 1.")],
          why="`i` goes 10 → 5 → 2 → 1, so the body runs 3 times. Then `1 > 1` is false and the loop ends."),
        Q("if, then if/elif", 3, "What does this print?", code="""
            x = 15
            if x > 10:
                print("A", end="")
            if x > 5:
                print("B", end="")
            elif x > 0:
                print("C", end="")
          """, wrong=[(out("A"), "The second `if` starts a new, independent check, so it runs too."),
                      (out("ABC"), "`elif` only runs when the `if` just above it was false."),
                      (out("B"), "The first `if` is separate and `15 > 10` is true.")],
          why="There are two separate decisions. The first `if` prints A. The second `if x > 5` is also true, so B prints and its `elif` is skipped."),
        Q("and, or, not", 3, "What does this print?", code="""
            print(not (3 > 2 and 2 > 3) or False)
          """, wrong=[(out("False"), "`3 > 2 and 2 > 3` is False, and `not False` is True."),
                      (out("None"), "Comparisons and `not` always give `True` or `False`."),
                      (err("SyntaxError"), "`not`, `and` and `or` can be combined like this.")],
          why="`3 > 2 and 2 > 3` is `True and False`, which is False. `not False` is True, and `True or False` is True."),
        Q("append a list", 4, "What does this print?", code="""
            lst = [1, 2, 3]
            lst.append([4, 5])
            print(len(lst))
          """, wrong=[(out("5"), "`append` adds its argument as *one* item, here a whole list. `extend` would add 4 and 5 separately."),
                      (out("3"), "`append` changes the list in place, so its length grows."),
                      (err("TypeError"), "Lists can hold any values, including other lists.")],
          why="`append([4, 5])` adds one item, the list `[4, 5]`, so `lst` is `[1, 2, 3, [4, 5]]` with length 4."),
        Q("range with a negative step", 4, "What does this print?", code="""
            for i in range(10, 0, -3):
                print(i, end=" ")
          """, wrong=[(out("10 7 4"), "1 is still greater than the stop value 0, so it's included."),
                      (out("9 6 3"), "`range` starts *at* its start value, 10."),
                      (out("10 7 4 1 -2"), "The stop value 0 is never reached or passed; -2 is beyond it.")],
          why="Counting down from 10 in steps of 3 gives 10, 7, 4, 1. The next value, -2, would pass the stop value 0, so it's left out."),
        Q("Two names, one list", 4, "What does this print?", code="""
            a = [1, 2, 3]
            b = a
            b[0] = 99
            print(a)
          """, wrong=[(out("[1, 2, 3]"), "`b = a` doesn't copy the list: both names point at the same list."),
                      (out("[99]"), "Only index 0 is replaced; the other items stay."),
                      (err("TypeError"), "Lists are mutable, so assigning to an index is fine.")],
          why="`b = a` makes `b` another name for the *same* list, so changing `b[0]` changes what `a` shows. Use `a[:]` or `a.copy()` for a real copy."),
        Q("List comprehension with a filter", 5, "What does this print?", code="""
            print([x * x for x in range(6) if x % 2 == 0])
          """, wrong=[(out("[4, 16]"), "0 is even too, and `0 * 0` is 0."),
                      (out("[0, 4, 16, 36]"), "`range(6)` stops at 5, so 6 is never used."),
                      (out("[1, 9, 25]"), "The filter keeps *even* `x`, where `x % 2 == 0`.")],
          why="`range(6)` is 0 to 5. The even ones are 0, 2, 4, and their squares are 0, 4, 16."),
        Q("Changing a tuple", 5, "What happens?", code="""
            t = (1, 2, 3)
            t[0] = 5
            print(t)
          """, wrong=[(out("(5, 2, 3)"), "Tuples are immutable: you can't assign to an index."),
                      (err("IndexError"), "Index 0 exists; the problem is changing it at all."),
                      (out("(1, 2, 3)"), "Python doesn't silently ignore the assignment; it raises an error.")],
          why="Tuples are immutable, so `t[0] = 5` raises `TypeError: 'tuple' object does not support item assignment`."),
        Q("Changing a parameter", 6, "What does this print?", code="""
            def add_one(n):
                n = n + 1

            n = 5
            add_one(n)
            print(n)
          """, wrong=[(out("6"), "Inside the function `n` is a separate local variable; the outer `n` isn't touched."),
                      (out("None"), "`print(n)` prints the outer variable, which is still 5. The function's (missing) return value is never printed."),
                      (err("NameError"), "`n` is defined before it's printed.")],
          why="The function changes its own local `n` and returns nothing. The global `n` is still 5. To change it you'd write `n = add_one(n)` with a `return`."),
        Q("Default parameter values", 6, "What does this print?", code="""
            def f(a, b=2):
                return a * b

            print(f(3), f(3, 3))
          """, wrong=[(out("3 9"), "When `b` isn't given it takes its default, 2."),
                      (out("6 6"), "A passed value overrides the default."),
                      (err("TypeError"), "`f(3)` is fine because `b` has a default.")],
          why="`f(3)` uses the default `b = 2`, giving 6. `f(3, 3)` passes `b = 3`, giving 9."),
        Q("print versus return", 6, "What does this print?", code="""
            def double(x):
                print(x * 2, end=" ")

            r = double(3)
            print(r)
          """, wrong=[(out("6 6"), "`double` prints but has no `return`, so `r` is `None`."),
                      (out("6"), "The second `print(r)` prints `None`."),
                      (out("None"), "The call `double(3)` still prints 6 first.")],
          why="Calling `double(3)` prints 6. With no `return`, the function gives back `None`, so `print(r)` shows `None`."),
        Q("Updating a dictionary", 7, "What does this print?", code="""
            d = {"a": 1, "b": 2}
            d["a"] += 5
            d["c"] = d.get("z", 0)
            print(d)
          """, wrong=[(out("{'a': 6, 'b': 2}"), "Assigning to a new key `d[\"c\"]` adds it."),
                      (err("KeyError"), "`.get(\"z\", 0)` returns the default 0 instead of failing on a missing key."),
                      (out("{'a': 5, 'b': 2, 'c': 0}"), "`+= 5` adds to the old value 1.")],
          why="`d[\"a\"]` becomes 6. `d.get(\"z\", 0)` returns 0 because `\"z\"` isn't a key, and that 0 is stored under the new key `\"c\"`."),
        Q("A set of letters", 7, "What does this print?", code="""
            print(len(set("banana")))
          """, wrong=[(out("6"), "A set keeps each value only once."),
                      (out("1"), "`set(\"banana\")` makes a set of the *letters*, not one item."),
                      (out("2"), "There are three different letters: b, a and n.")],
          why="`set(\"banana\")` is `{'b', 'a', 'n'}`: duplicates are dropped, leaving 3 items."),
        Q("Binary search steps", 8, "Binary search looks for a value in a **sorted** list of 1,000 numbers. At most about how many elements does it need to look at?",
          ans="About 10",
          wrong=[("About 500", "That's the *average* for linear search, which checks items one by one."),
                 ("1,000", "That's the worst case for linear search. Binary search halves the range each step."),
                 ("About 100", "Halving 1,000 reaches 1 after about 10 steps, since 2¹⁰ = 1,024.")],
          why="Each step halves the part of the list still to search: 1,000 → 500 → 250 → … → 1 takes about 10 steps (2¹⁰ = 1,024). That's why binary search is O(log n)."),
        Q("Methods that return self", 9, "What does this print?", code="""
            class Counter:
                def __init__(self):
                    self.n = 0

                def add(self):
                    self.n += 1
                    return self

            c = Counter()
            c.add().add()
            print(c.n)
          """, wrong=[(out("1"), "`add` returns the same object, so the second `.add()` runs on `c` too."),
                      (out("0"), "Each call to `add` changes `self.n`, which is `c.n`."),
                      (err("AttributeError"), "`add` returns `self`, a Counter, which does have an `add` method.")],
          why="`c.add()` adds 1 and returns `c` itself, so `.add()` is called on `c` again. `c.n` ends at 2."),
        Q("try, except, finally", 10, "What does this print?", code="""
            try:
                x = int("3.5")
                print("A", end="")
            except ValueError:
                print("B", end="")
            finally:
                print("C", end="")
          """, wrong=[(out("AC"), "`int(\"3.5\")` fails: `int` can't read text with a decimal point."),
                      (out("B"), "`finally` always runs, error or not."),
                      (out("3AC"), "The error happens before `print(\"A\")`, and the value is never printed.")],
          why="`int(\"3.5\")` raises ValueError, so the rest of the `try` is skipped and the `except` prints B. `finally` runs no matter what and prints C. (`int(float(\"3.5\"))` would work.)"),
        Q("floor and round", 11, "What does this print?", code="""
            import math
            print(math.floor(-2.5), round(2.5))
          """, wrong=[(out("-2 3"), "`floor` rounds *down*, towards minus infinity, so -2.5 goes to -3."),
                      (out("-3 3"), "Python's `round` sends exact halves to the nearest *even* number, so `round(2.5)` is 2."),
                      (out("-2 2"), "`floor(-2.5)` is -3: down means more negative.")],
          why="`math.floor` always rounds down (towards minus infinity): -2.5 → -3. `round` uses banker's rounding for exact halves: 2.5 → 2 (and 3.5 → 4)."),
    ]),
    dict(slug="mcq-02-practice-paper-2", n=2, topics="Types, operators, loops, nested lists, scope, dictionaries and sets, sorting, classes", qs=[
        Q("The type of a division", 1, "What does this print?", code="""
            print(type(10 / 2))
          """, wrong=[(out("<class 'int'>"), "`/` always gives a float, even when the answer is whole."),
                      (out("5"), "`type()` gives the type, not the value."),
                      (out("<class 'number'>"), "Python has no `number` type; it's `int` or `float`.")],
          why="`10 / 2` is `5.0`, a float. Use `//` if you want an int."),
        Q("Chaining string methods", 2, "What does this print?", code="""
            s = "hello world"
            print(s.upper().count("O"))
          """, wrong=[(out("0"), "`upper()` runs first, so the string has capital O's to count."),
                      (out("1"), "There are two o's: in hell**o** and w**o**rld."),
                      (err("AttributeError"), "`upper()` returns a string, which has a `count` method.")],
          why="`s.upper()` is `\"HELLO WORLD\"`, which has 2 capital O's."),
        Q("Powers of powers", 2, "What does this print?", code="""
            print(2 ** 3 ** 2)
          """, wrong=[(out("64"), "`**` groups from the *right*: it's `2 ** (3 ** 2)`, not `(2 ** 3) ** 2`."),
                      (out("36"), "`**` is power, not multiplication."),
                      (out("12"), "`**` is power: `3 ** 2` is 9, then `2 ** 9`.")],
          why="Exponents are evaluated right to left: `3 ** 2` is 9, then `2 ** 9` is 512."),
        Q("Slicing with a negative step", 2, "What does this print?", code="""
            s = "abcdef"
            print(s[::-2])
          """, wrong=[(out("fedcba"), "That's `s[::-1]`. A step of -2 skips every other character."),
                      (out("ace"), "A negative step walks from the *end* of the string."),
                      (out("eca"), "Walking backwards from the end starts at `f`.")],
          why="`[::-2]` starts at the last character and moves back 2 at a time: f, d, b."),
        Q("Length of a string with \\n", 2, "What does this print?", code="""
            print(len("Hi\\n"))
          """, wrong=[(out("4"), "`\\n` is one character (a newline), even though it's written with two symbols."),
                      (out("2"), "The newline counts as a character."),
                      (err("SyntaxError"), "`\\n` is a normal escape sequence inside a string.")],
          why="`\"Hi\\n\"` has three characters: H, i and a newline."),
        Q("continue in a while loop", 3, "What does this print?", code="""
            i = 0
            total = 0
            while i < 5:
                i += 1
                if i == 3:
                    continue
                total += i
            print(total)
          """, wrong=[(out("15"), "`continue` skips the rest of the body when `i` is 3, so 3 isn't added."),
                      (out("3"), "`continue` skips one round; `break` would stop the loop."),
                      (out("10"), "`i` goes up to 5 and 5 is added: 1 + 2 + 4 + 5.")],
          why="`i` takes 1, 2, 3, 4, 5. When it's 3, `continue` jumps back to the condition, skipping `total += i`. So the total is 1 + 2 + 4 + 5 = 12."),
        Q("while True with break", 3, "What does this print?", code="""
            n = 0
            while True:
                n += 2
                if n > 7:
                    break
            print(n)
          """, wrong=[(out("7"), "`n` goes up in 2s from 0, so it's always even."),
                      (out("6"), "At 6 the test `6 > 7` is false, so the loop goes round again."),
                      (out("10"), "`break` stops the loop straight away at 8.")],
          why="`n` goes 2, 4, 6, 8. At 8 the test `n > 7` is true and `break` leaves the loop."),
        Q("Truthiness", 3, "What does this print?", code="""
            print(bool(""), bool("0"), bool(0))
          """, wrong=[(out("False False False"), "`\"0\"` is a non-empty string, and every non-empty string is truthy."),
                      (out("True True False"), "The empty string `\"\"` is falsy."),
                      (out("False True True"), "The number 0 is falsy.")],
          why="Empty strings and the number 0 are falsy. `\"0\"` is a string with one character in it, so it's truthy."),
        Q("What .sort() returns", 4, "What does this print?", code="""
            x = [3, 1, 2].sort()
            print(x)
          """, wrong=[(out("[1, 2, 3]"), "`.sort()` sorts the list in place and returns `None`. `sorted([3, 1, 2])` returns the new list."),
                      (out("[3, 1, 2]"), "`x` isn't the list at all; it's what `.sort()` returned."),
                      (err("AttributeError"), "Lists do have a `sort` method.")],
          why="`list.sort()` changes the list in place and returns `None`, so `x` is `None`. This is a classic bug: use `sorted(...)` when you need the result."),
        Q("Slices and negative indexes", 4, "What does this print?", code="""
            lst = [1, 2, 3, 4, 5]
            print(lst[1:-1], lst[-2])
          """, wrong=[(out("[2, 3, 4, 5] 4"), "The stop index -1 (the last item) is excluded."),
                      (out("[1, 2, 3, 4] 4"), "The slice starts at index 1, which is the value 2."),
                      (out("[2, 3, 4] 2"), "`lst[-2]` is the second-to-last item.")],
          why="`lst[1:-1]` drops the first and last items: `[2, 3, 4]`. `lst[-2]` is the second from the end: 4."),
        Q("Nested loop count", 4, "What does this print?", code="""
            total = 0
            for i in range(1, 4):
                for j in range(i):
                    total += 1
            print(total)
          """, wrong=[(out("9"), "The inner loop runs `i` times, not 3 times every round."),
                      (out("3"), "The inner loop runs more than once for i = 2 and i = 3."),
                      (out("10"), "`range(1, 4)` is 1, 2, 3, so the total is 1 + 2 + 3.")],
          why="For `i` = 1, 2, 3 the inner loop runs 1, 2 and 3 times: 6 in total."),
        Q("Swapping with tuples", 5, "What does this print?", code="""
            a, b = 1, 2
            a, b = b, a + b
            print(a, b)
          """, wrong=[(out("2 4"), "The right-hand side is worked out *first*, using the old `a` (1)."),
                      (out("2 3 1"), "Two names, two values: `a, b = ...` unpacks a pair."),
                      (out("1 3"), "`a` gets the old `b`, which is 2.")],
          why="Python evaluates `b, a + b` as `(2, 3)` using the old values, then assigns: `a = 2`, `b = 3`."),
        Q("A grid built with a comprehension", 5, "What does this print?", code="""
            grid = [[0] * 3 for _ in range(2)]
            grid[0][1] = 5
            print(grid)
          """, wrong=[(out("[[0, 5, 0], [0, 5, 0]]"), "That's the bug you get with `[[0] * 3] * 2`, where both rows are the same list. The comprehension builds a fresh row each time."),
                      (out("[[5, 0, 0], [0, 0, 0]]"), "`[0][1]` is row 0, column 1: the middle."),
                      (out("[[0, 0, 0], [0, 5, 0]]"), "The first index picks the row: row 0.")],
          why="The comprehension makes a new `[0, 0, 0]` list for each row, so only row 0 changes. With `[[0] * 3] * 2` both rows would be one shared list."),
        Q("enumerate", 5, "What does this print?", code="""
            print([(i, c) for i, c in enumerate("hi")])
          """, wrong=[(out("[(1, 'h'), (2, 'i')]"), "`enumerate` counts from 0 unless you pass `start=1`."),
                      (out("[('h', 0), ('i', 1)]"), "`enumerate` gives (index, item), index first."),
                      (out("['h', 'i']"), "Each element is a pair `(i, c)`.")],
          why="`enumerate(\"hi\")` yields `(0, 'h')` and `(1, 'i')`."),
        Q("Local and global x", 6, "What does this print?", code="""
            x = 10

            def f():
                x = 5
                return x * 2

            print(f(), x)
          """, wrong=[(out("10 5"), "`x = 5` inside `f` makes a new local variable; the global `x` stays 10."),
                      (out("20 10"), "Inside `f`, `x` is the local 5, so `f()` returns 10."),
                      (err("UnboundLocalError"), "`f` assigns `x` before reading it, so there's no problem.")],
          why="Inside `f`, `x = 5` is a local variable, so `f()` returns 10. Outside, the global `x` is untouched at 10."),
        Q("A function that changes a list", 6, "What does this print?", code="""
            def f(lst):
                lst.append(4)

            a = [1]
            f(a)
            print(a)
          """, wrong=[(out("[1]"), "`lst` and `a` are the same list object, and `append` changes it in place."),
                      (out("None"), "We print `a`, not the result of `f`."),
                      (out("[4]"), "`append` adds to the end; it doesn't replace.")],
          why="Passing a list to a function passes the same list. `append` mutates it, so `a` becomes `[1, 4]`. (Re-assigning `lst = ...` inside the function would *not* change `a`.)"),
        Q("Counting words", 7, "What does this print?", code="""
            d = {}
            for w in "a b a c a".split():
                d[w] = d.get(w, 0) + 1
            print(d["a"], len(d))
          """, wrong=[(out("3 5"), "`len(d)` counts *keys*, and there are only 3 different words."),
                      (out("1 3"), "Each `a` adds 1 to the count already stored."),
                      (err("KeyError"), "`d.get(w, 0)` returns 0 for a word not seen yet.")],
          why="The counter ends as `{'a': 3, 'b': 1, 'c': 1}`: 'a' was seen 3 times and there are 3 keys."),
        Q("Set operations", 7, "What does this print?", code="""
            s = {1, 2, 3}
            t = {2, 3, 4}
            print(s & t, s - t)
          """, wrong=[(out("{1, 2, 3, 4} {1}"), "`&` is the *intersection* (in both); `|` is the union."),
                      (out("{2, 3} {4}"), "`s - t` is what's in `s` but not in `t`."),
                      (err("TypeError"), "Sets support `&`, `|` and `-`.")],
          why="`s & t` keeps what's in both: `{2, 3}`. `s - t` keeps what's in `s` only: `{1}`."),
        Q("A missing key", 7, "What happens?", code="""
            d = {"x": 1}
            print(d["y"])
          """, wrong=[(out("None"), "Square brackets don't return `None` for a missing key; `d.get(\"y\")` would."),
                      (out("0"), "There's no default; the key just isn't there."),
                      (err("IndexError"), "Dictionaries raise `KeyError`; `IndexError` is for lists and strings.")],
          why="Reading a key that doesn't exist with `d[key]` raises `KeyError`. Use `d.get(key)` or check `if key in d` first."),
        Q("One bubble sort pass", 8, "This is one pass of bubble sort. What does it print?", code="""
            lst = [4, 1, 3, 2]
            for i in range(len(lst) - 1):
                if lst[i] > lst[i + 1]:
                    lst[i], lst[i + 1] = lst[i + 1], lst[i]
            print(lst)
          """, wrong=[(out("[1, 2, 3, 4]"), "One pass isn't enough to sort this list; it only guarantees the largest is at the end."),
                      (out("[1, 4, 3, 2]"), "The pass keeps going after the first swap, carrying 4 to the end."),
                      (out("[4, 3, 2, 1]"), "Bubble sort swaps when the left item is *bigger*, so it sorts ascending.")],
          why="4 bubbles right: [1, 4, 3, 2] → [1, 3, 4, 2] → [1, 3, 2, 4]. After one pass the largest value is in place; 3 and 2 still need another pass."),
        Q("__str__", 9, "What does this print?", code="""
            class Person:
                def __init__(self, name):
                    self.name = name

                def __str__(self):
                    return "Person(" + self.name + ")"

            print(Person("Ann"))
          """, wrong=[(out("Ann"), "`print` uses `__str__`, which wraps the name."),
                      (out("<__main__.Person object>"), "That's the default you'd see *without* a `__str__` method."),
                      (err("TypeError"), "`__str__` returns a string, as it must.")],
          why="`print(obj)` calls `obj.__str__()`, which returns `\"Person(Ann)\"`."),
        Q("Which except runs?", 10, "What does this print?", code="""
            try:
                print(10 / 0)
            except ZeroDivisionError:
                print("zero")
            except Exception:
                print("other")
          """, wrong=[(out("other"), "Python uses the *first* `except` that matches, and ZeroDivisionError matches first."),
                      (out("inf"), "Dividing by zero raises an error in Python; it doesn't give infinity."),
                      (out("zero other"), "Only one `except` block runs.")],
          why="`10 / 0` raises ZeroDivisionError. The first matching `except` handles it and the others are skipped."),
    ]),
    dict(slug="mcq-03-practice-paper-3", n=3, topics="String methods, loops, list traps, tuples, functions, dictionaries, searching, classes, files, modules", qs=[
        Q("Repeat and join", 1, "What does this print?", code="""
            print(3 * "ab" + "c")
          """, wrong=[(out("abcabcabc"), "`*` binds tighter than `+`, so only `\"ab\"` is repeated."),
                      (out("3abc"), "`3 * \"ab\"` repeats the string 3 times."),
                      (err("TypeError"), "int * str is allowed: it repeats the string.")],
          why="`3 * \"ab\"` is `\"ababab\"` (multiplication first), then `+ \"c\"` gives `\"abababc\"`."),
        Q("Converting numbers", 2, "What does this print?", code="""
            print(int(7.9), round(7.5), float(3))
          """, wrong=[(out("8 8 3.0"), "`int()` cuts off the decimals; it doesn't round."),
                      (out("7 7 3"), "`round(7.5)` goes to the nearest even number, 8; `float(3)` is `3.0`."),
                      (out("7 8 3"), "`float(3)` prints as `3.0`.")],
          why="`int(7.9)` truncates to 7. `round(7.5)` is 8 (halves go to the even neighbour). `float(3)` is `3.0`."),
        Q("Slicing past the end", 2, "What does this print?", code="""
            print("Python"[2:100])
          """, wrong=[(err("IndexError"), "Slices never raise IndexError; they just stop at the end of the string."),
                      (out("tho"), "The slice runs to the end of the string, since 100 is past it."),
                      (out("ython"), "Index 2 is `t`.")],
          why="A slice's stop can be past the end: Python just stops at the last character. `\"Python\"[2:]` is `\"thon\"`."),
        Q("split with an empty field", 2, "What does this print?", code="""
            print("a,b,,c".split(","))
          """, wrong=[(out("['a', 'b', 'c']"), "Two commas in a row leave an empty string between them."),
                      (out("['a,b,,c']"), "The separator `\",\"` is in the string, so it gets cut."),
                      (out("['a', 'b', ',', 'c']"), "The separators themselves are removed.")],
          why="Splitting on `,` cuts at every comma, so `,,` gives an empty string `''` in the middle."),
        Q("join", 2, "What does this print?", code="""
            print(" - ".join(["a", "b", "c"]))
          """, wrong=[(out("a - b - c - "), "`join` puts the separator only *between* items."),
                      (out("['a', 'b', 'c']"), "`join` returns one string, not a list."),
                      (out("abc"), "The separator `\" - \"` goes between each pair.")],
          why="`sep.join(items)` glues the items with `sep` in between: `\"a - b - c\"`."),
        Q("Counting with in", 3, "What does this print?", code="""
            count = 0
            for c in "Mississippi":
                if c in "sp":
                    count += 1
            print(count)
          """, wrong=[(out("0"), "`c in \"sp\"` checks if `c` is one of the letters s or p."),
                      (out("4"), "The p's count too."),
                      (out("1"), "`c` is one letter at a time, so `in` checks letter by letter.")],
          why="`c in \"sp\"` is true for each s (4) and each p (2): 6."),
        Q("index, count, max", 4, "What does this print?", code="""
            lst = [3, 1, 4, 1, 5]
            print(lst.index(1), lst.count(1), max(lst))
          """, wrong=[(out("3 2 5"), "`index` gives the *first* position of the value."),
                      (out("0 2 5"), "Index 0 holds 3; the first 1 is at index 1."),
                      (out("1 1 5"), "1 appears twice.")],
          why="The first 1 is at index 1, there are two 1's, and the biggest value is 5."),
        Q("Removing while looping", 4, "What does this print?", code="""
            lst = [2, 4, 6, 7]
            for x in lst:
                if x % 2 == 0:
                    lst.remove(x)
            print(lst)
          """, wrong=[(out("[7]"), "Removing items during the loop shifts the rest left, so the loop skips some."),
                      (out("[2, 4, 6, 7]"), "`remove` really does change the list."),
                      (err("RuntimeError"), "Lists don't stop you changing them in a loop; they just behave surprisingly.")],
          why="The loop walks by position. It removes 2 (list is now [4, 6, 7]) then moves to position 1, which is 6, skipping 4. It removes 6, leaving [4, 7]. Loop over a copy (`lst[:]`) or build a new list instead."),
        Q("range with a step", 4, "What does this print?", code="""
            print(list(range(2, 11, 4)))
          """, wrong=[(out("[2, 6]"), "10 is below the stop value 11, so it's included."),
                      (out("[2, 6, 10, 14]"), "14 is past the stop value 11."),
                      (out("[4, 8]"), "`range` starts at its first argument, 2.")],
          why="From 2 in steps of 4: 2, 6, 10. The next, 14, is past the stop of 11."),
        Q("A list inside a tuple", 5, "What does this print?", code="""
            t = (1, [2, 3])
            t[1].append(4)
            print(t)
          """, wrong=[(err("TypeError"), "We're not assigning to the tuple, we're changing the list *inside* it, which is allowed."),
                      (out("(1, [2, 3])"), "`append` changes the list in place."),
                      (out("(1, [2, 3], 4)"), "4 goes into the inner list, not the tuple.")],
          why="A tuple can't change which objects it holds, but the list it holds is still mutable. So `t` becomes `(1, [2, 3, 4])`."),
        Q("sum of lengths", 5, "What does this print?", code="""
            print(sum([len(w) for w in ["hi", "there"]]))
          """, wrong=[(out("2"), "That's the number of words; we sum their lengths."),
                      (out("[2, 5]"), "`sum` adds the list up to one number."),
                      (out("hithere"), "`len` gives numbers, and `sum` adds numbers.")],
          why="The comprehension gives `[2, 5]` and `sum` adds them: 7."),
        Q("Mutable default argument", 6, "What does this print?", code="""
            def f(x, acc=[]):
                acc.append(x)
                return acc

            f(1)
            print(f(2))
          """, wrong=[(out("[2]"), "The default list is created *once*, when the function is defined, and shared between calls."),
                      (out("[1]"), "The second call appends 2 to the same list."),
                      (out("None"), "`f` returns `acc`.")],
          why="Default values are made once. Both calls share the same `acc` list, so it holds `[1, 2]`. The fix is `acc=None` and `if acc is None: acc = []`."),
        Q("A missing return", 6, "What does this print?", code="""
            def sign(n):
                if n > 0:
                    return "pos"

            print(sign(-1))
          """, wrong=[(out("pos"), "-1 isn't greater than 0, so the `return` never runs."),
                      (out("neg"), "There's no code that makes `\"neg\"`."),
                      (err("TypeError"), "Falling off the end of a function is fine; it returns `None`.")],
          why="When no `return` runs, a function returns `None`."),
        Q("Updating values in a loop", 7, "What does this print?", code="""
            d = {"a": 1, "b": 2}
            for k in d:
                d[k] *= 10
            print(sum(d.values()))
          """, wrong=[(out("3"), "`d[k] *= 10` changes each value in the dictionary."),
                      (err("RuntimeError"), "Changing *values* while looping is fine; adding or removing keys is what's not allowed."),
                      (out("ab"), "`d.values()` are the numbers.")],
          why="The loop makes the values 10 and 20, and their sum is 30."),
        Q("Sorting a dictionary", 7, "What does this print?", code="""
            print(sorted({"b": 1, "a": 2}))
          """, wrong=[(out("[1, 2]"), "Looping over (or sorting) a dict uses its *keys*."),
                      (out("{'a': 2, 'b': 1}"), "`sorted` always returns a list."),
                      (out("[('a', 2), ('b', 1)]"), "That would be `sorted(d.items())`.")],
          why="`sorted(d)` sorts the keys and returns them as a list: `['a', 'b']`."),
        Q("Binary search needs…", 8, "What must be true for binary search to work on a list?",
          ans="The list must already be sorted",
          wrong=[("The list must contain only numbers", "Binary search works on anything that can be compared, such as strings."),
                 ("The list length must be a power of 2", "The midpoint is rounded down, so any length works."),
                 ("The value must be in the list", "If it isn't there, the search simply ends and reports not found.")],
          why="Binary search throws away half the list by comparing with the middle value. That only works if the list is in order."),
        Q("Linear search", 8, "What does this print?", code="""
            def find(lst, target):
                for i in range(len(lst)):
                    if lst[i] == target:
                        return i
                return -1

            print(find([4, 2, 4], 4), find([1], 3))
          """, wrong=[(out("2 -1"), "`return` leaves at the *first* match, index 0."),
                      (out("0 None"), "If the loop finishes, the function returns -1."),
                      (out("0 0"), "3 isn't in `[1]`, so the loop ends without returning.")],
          why="The function returns as soon as it finds a match (index 0), and returns -1 only after checking everything."),
        Q("Class and instance attributes", 9, "What does this print?", code="""
            class Dog:
                sound = "woof"

            d = Dog()
            e = Dog()
            d.sound = "yap"
            print(d.sound, e.sound)
          """, wrong=[(out("yap yap"), "`d.sound = ...` creates an attribute on `d` only; `e` still uses the class value."),
                      (out("woof woof"), "`d` now has its own `sound`, which wins over the class attribute."),
                      (err("AttributeError"), "You can add attributes to an object at any time.")],
          why="Assigning `d.sound` gives `d` its own attribute. `e` has none, so it falls back to the class attribute `\"woof\"`."),
        Q("Opening a file with 'w'", 10, "`data.txt` already holds 10 lines. What does `open(\"data.txt\", \"w\")` do?",
          ans="Empties the file, so writing starts from scratch",
          wrong=[("Adds new writes to the end of the file", "That's mode `\"a\"` (append)."),
                 ("Raises an error because the file exists", "That's mode `\"x\"`."),
                 ("Opens it for reading only", "That's mode `\"r\"`, the default.")],
          why="Mode `\"w\"` truncates the file (deletes what was there) or creates it if it doesn't exist. Use `\"a\"` to add to the end."),
        Q("Returning from except", 10, "What does this print?", code="""
            def safe_div(a, b):
                try:
                    return a / b
                except ZeroDivisionError:
                    return None

            print(safe_div(6, 3), safe_div(1, 0))
          """, wrong=[(out("2 None"), "`/` always gives a float: 2.0."),
                      (err("ZeroDivisionError"), "The error is caught by the `except`, which returns `None`."),
                      (out("2.0 0"), "The `except` returns `None`, not 0.")],
          why="`6 / 3` is `2.0`. `1 / 0` raises ZeroDivisionError, which is caught, so the function returns `None`."),
        Q("A random dice roll", 11, "Which expression gives a random whole number from 1 to 6, with 6 possible?",
          ans="`random.randint(1, 6)`",
          wrong=[("`random.randrange(1, 6)`", "`randrange` excludes its stop value, like `range`, so it never gives 6."),
                 ("`random.random() * 6`", "`random()` gives a float between 0 and 1, so this is a float, not a whole number."),
                 ("`random.choice(range(6))`", "`range(6)` is 0 to 5.")],
          why="`randint(a, b)` includes both ends. `randrange(1, 7)` would also work."),
    ]),
]


def render(paper):
    rng = random.Random(paper["slug"])
    lines = []
    # Spread the correct answer evenly over A to D.
    slots = [k % 4 for k in range(len(paper["qs"]))]
    rng.shuffle(slots)
    for i, q in enumerate(paper["qs"], 1):
        code = textwrap.dedent(q["code"]).strip("\n") if q["code"] else None
        ans = q["ans"] or run(code)
        opts = [(ans, None)] + q["wrong"]
        texts = [o[0] for o in opts]
        assert len(set(texts)) == 4, f"{q['title']}: duplicate options {texts}"
        wrong_order = [1, 2, 3]
        rng.shuffle(wrong_order)
        order = wrong_order[:]
        order.insert(slots[i - 1], 0)
        letters = "ABCD"
        correct = letters[order.index(0)]
        lines += [f"## Q{i} — {q['title']}", ""]
        lines += [f"**Question.** {q['q']}", ""]
        if code:
            lines += ["```python", code, "```", ""]
        for k, o in enumerate(order):
            lines.append(f"- {letters[k]}. {opts[o][0]}")
        lines += ["", f"**Answer: {correct}.**", "", q["why"], ""]
        if code:
            lines += ["Run it and change it to see why:", "", "```python", code, "```", ""]
        lines += ["> [!failure] Why the others are wrong"]
        for k, o in enumerate(order):
            if o:
                lines.append(f"> - **{letters[k]}:** {opts[o][1]}")
        name = LECTURES[q['lec']]
        lines += ["", f"Revise it in [[{name}|Lecture {q['lec']}: {name.split('-', 1)[1]}]].", ""]
    return "\n".join(lines)


def main():
    for p in PAPERS:
        n = p["n"]
        body = render(p)
        fm = f"""---
title: "Multiple-Choice Practice Paper {n}"
label: "MCQ Practice {n}"
topics: "{p['topics']}"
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

# Multiple-Choice Practice Paper {n}

> [!info] About this paper
> {len(p['qs'])} multiple-choice questions in course order, written for this site because this year's exam may be multiple choice. They are not from an official paper. Every code answer was checked by running it in Python. Pick an answer to see whether it's right and why each option is right or wrong; after answering you can run the code yourself.

"""
        path = os.path.join(ROOT, f"{p['slug']}.md")
        with open(path, "w") as f:
            f.write(fm + body)
        keys = [l[-4] for l in body.splitlines() if l.startswith("**Answer:")]
        print(p["slug"], len(p["qs"]), "questions, key spread", {k: keys.count(k) for k in "ABCD"})


if __name__ == "__main__":
    main()
