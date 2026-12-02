from emit import write_all

READ_NUMS = 'nums = [int(x) for x in input("Numbers, separated by spaces: ").split()]\n'

EX = [
    # ------------------------------------------------------------ Lecture 4
    dict(
        id="l04-list-methods-predict",
        title="append, sort and None",
        kind="predict", level="warm-up", lecture=4, order=1, topics=["lists", "mutability", "sort vs sorted"],
        code="""
            a = [3, 1, 2]
            b = a
            b.append(5)
            print(a)
            c = a.sort()
            print(a, c)
            d = sorted([9, 7, 8])
            print(d, a.pop(), a)
        """,
        output="""
            [3, 1, 2, 5]
            [1, 2, 3, 5] None
            [7, 8, 9] 5 [1, 2, 3]
        """,
        prompt="""
            Predict the output. Two classic traps live here: two names for one list, and what `.sort()` returns.
        """,
        hints=["`b = a` doesn't copy the list: both names point at the same list.", "`.sort()` sorts in place and returns `None`; `sorted()` returns a new list."],
        explanation="""
            `b = a` makes `b` another name for the same list, so appending through `b` changes `a`. `a.sort()` sorts `a` itself and returns `None`, so `c` is `None`. In the last line the arguments are evaluated left to right: `d`, then `a.pop()` removes and returns `5`, and then `a` is printed after the pop.
        """,
    ),
    dict(
        id="l04-above-average",
        title="How many are above the average?",
        kind="write", level="core", lecture=4, order=2, topics=["lists", "for", "sum/len"],
        starter=READ_NUMS + "# The line above reads the numbers into a list called nums.\n\n",
        solution=READ_NUMS + """
            avg = sum(nums) / len(nums)
            count = 0
            for x in nums:
                if x > avg:
                    count += 1
            print("Average:", avg)
            print("Above average:", count)
        """.replace("            ", ""),
        tests=[
            dict(stdin=["4 8 6 2"], contains=["Average: 5.0", "Above average: 2"]),
            dict(stdin=["5 5 5"], contains=["Average: 5.0", "Above average: 0"]),
            dict(stdin=["1 2 3 4 100"], contains=["Average: 22.0", "Above average: 1"]),
        ],
        prompt="""
            The first line (given) reads numbers typed on one line into a list `nums`. Print their average and how many numbers are **strictly** above it:

            ```text
            Numbers, separated by spaces: 4 8 6 2
            Average: 5.0
            Above average: 2
            ```
        """,
        hints=["`sum(nums) / len(nums)` is the average.", "Loop over the list with `for x in nums:` and count with an accumulator."],
        explanation="""
            Compute the average once, before the loop, then count with `count += 1` inside an `if`. Recomputing the average inside the loop would give the same answer but much more slowly.
        """,
    ),
    dict(
        id="l04-largest-no-max",
        title="Largest without max()",
        kind="write", level="core", lecture=4, order=3, topics=["lists", "for", "running maximum"], mock=True,
        starter=READ_NUMS + "# Find the largest number and its position WITHOUT using max() or sort.\n\n",
        solution=READ_NUMS + """
            best = nums[0]
            pos = 0
            for i in range(1, len(nums)):
                if nums[i] > best:
                    best = nums[i]
                    pos = i
            print("Largest:", best, "at index", pos)
        """.replace("            ", ""),
        tests=[
            dict(stdin=["3 9 4 9 1"], contains=["Largest: 9 at index 1"]),
            dict(stdin=["-5 -2 -8"], contains=["Largest: -2 at index 1"]),
            dict(stdin=["7"], contains=["Largest: 7 at index 0"]),
            dict(stdin=["1 2 3"], contains=["Largest: 3 at index 2"]),
        ],
        prompt="""
            Without `max()` or sorting, print the largest number and the index where it **first** appears:

            ```text
            Numbers, separated by spaces: 3 9 4 9 1
            Largest: 9 at index 1
            ```

            It must work for negative numbers too.
        """,
        hints=[
            "Start with `best = nums[0]`, not `best = 0`. Why does 0 fail for `-5 -2 -8`?",
            "Use `range(len(nums))` (or `enumerate`) so you know each item's index.",
            "Use `>` rather than `>=` so a later equal value doesn't replace the first one.",
        ],
        explanation="""
            The running-maximum pattern: assume the first item is the best, then replace it whenever you see something bigger. Starting from `nums[0]` (not `0`) makes it work for all-negative lists. Using `>` keeps the **first** position when the maximum repeats.
        """,
    ),
    dict(
        id="l04-star-triangle-parsons",
        title="Star triangle (nested loops)",
        kind="parsons", level="core", lecture=4, order=4, topics=["nested loops", "range", "print end"],
        solution="""
            n = 4
            for row in range(1, n + 1):
                for col in range(row):
                    print("*", end="")
                print()
        """,
        distractors=["    for col in range(n):"],
        tests=[dict(name="prints the triangle", stdout="*\n**\n***\n****\n")],
        prompt="""
            Put the lines in order to print this triangle for `n = 4`:

            ```text
            *
            **
            ***
            ****
            ```

            The indentation is already on each line. One line doesn't belong.
        """,
        hints=["The outer loop picks the row; the inner loop prints that row's stars.", "Row 1 has 1 star, row 2 has 2 stars: the inner loop's range depends on `row`."],
        explanation="""
            The outer loop runs once per row. The inner loop prints `row` stars with `end=""` so they stay on one line, and the bare `print()` after it ends the line. Nested-loop pattern questions appear in three past papers.
        """,
    ),
    dict(
        id="l04-unique-fill",
        title="Unique items, first-seen order",
        kind="fill", level="core", lecture=4, order=5, topics=["lists", "in", "append"],
        starter="""
            words = input("Words: ").split()
            unique = ___
            for w in words:
                if w ___ unique:
                    unique.___(w)
            print(unique)
        """,
        solution="""
            words = input("Words: ").split()
            unique = []
            for w in words:
                if w not in unique:
                    unique.append(w)
            print(unique)
        """,
        tests=[
            dict(stdin=["to be or not to be"], contains=["['to', 'be', 'or', 'not']"]),
            dict(stdin=["a a a"], contains=["['a']"]),
        ],
        prompt="""
            Fill the blanks so the program prints each word once, in the order it first appears.
        """,
        hints=["Start with an empty list.", "Only add a word if it is **not in** the list yet."],
        explanation="""
            Start with `[]`, and append a word only when `w not in unique`. (A `set` would also remove duplicates, but sets don't keep the order.)
        """,
    ),
    dict(
        id="l04-running-total",
        title="Running totals",
        kind="write", level="exam", lecture=4, order=6, topics=["lists", "accumulator", "append"],
        starter=READ_NUMS + "# Build a new list where each item is the sum of nums up to that point.\n\n",
        solution=READ_NUMS + """
            totals = []
            running = 0
            for x in nums:
                running += x
                totals.append(running)
            print(totals)
        """.replace("            ", ""),
        tests=[
            dict(stdin=["1 2 3 4"], contains=["[1, 3, 6, 10]"]),
            dict(stdin=["5 -5 5"], contains=["[5, 0, 5]"]),
            dict(stdin=["7"], contains=["[7]"]),
        ],
        prompt="""
            Print a new list of **running totals** (cumulative sums): item `i` is the sum of `nums[0]` up to `nums[i]`.

            ```text
            Numbers, separated by spaces: 1 2 3 4
            [1, 3, 6, 10]
            ```
        """,
        hints=["Keep a `running` total and `append` it after each addition."],
        explanation="""
            One accumulator (`running`) and one output list. This is the "cumulative sum" exercise from the lecture's companion notebook, and the same build-a-new-list shape shows up in most exam Part A questions.
        """,
    ),
    # ------------------------------------------------------------ Lecture 5
    dict(
        id="l05-comprehension-fill",
        title="Squares of the even numbers",
        kind="fill", level="warm-up", lecture=5, order=1, topics=["list comprehension"],
        starter="""
            nums = [3, 4, 7, 10, 12, 15]
            squares = [___ for n in nums if ___]
            print(squares)
        """,
        solution="""
            nums = [3, 4, 7, 10, 12, 15]
            squares = [n ** 2 for n in nums if n % 2 == 0]
            print(squares)
        """,
        tests=[dict(stdin=[], stdout="[16, 100, 144]\n")],
        prompt="""
            Complete the list comprehension so it builds the squares of only the **even** numbers: `[16, 100, 144]`.
        """,
        hints=["The shape is `[expression for item in list if condition]`."],
        explanation="""
            `[n ** 2 for n in nums if n % 2 == 0]`: the `if` filters, the expression at the front transforms what's left.
        """,
    ),
    dict(
        id="l05-zip-enumerate-predict",
        title="zip and enumerate",
        kind="predict", level="core", lecture=5, order=2, topics=["zip", "enumerate", "tuples"],
        code="""
            names = ["Avi", "Bat", "Gil"]
            scores = [80, 95]
            for i, name in enumerate(names, start=1):
                print(i, name)
            print(list(zip(names, scores)))
            a, b = 1, 2
            a, b = b, a + b
            print(a, b)
        """,
        output="""
            1 Avi
            2 Bat
            3 Gil
            [('Avi', 80), ('Bat', 95)]
            2 3
        """,
        prompt="""
            Predict the output. Note that the two lists passed to `zip` have different lengths.
        """,
        hints=["`zip` stops at the shorter list.", "In `a, b = b, a + b` the whole right side is worked out **before** anything is assigned."],
        explanation="""
            `enumerate(..., start=1)` numbers from 1. `zip` pairs items up as tuples and stops when the shortest list runs out, so `Gil` has no partner. Parallel assignment evaluates `b, a + b` as `(2, 3)` first, then assigns both.
        """,
    ),
    dict(
        id="l05-seven-boom",
        title="7 BOOM",
        kind="write", level="core", lecture=5, order=3, topics=["list comprehension", "str", "%"], mock=True,
        starter="""
            n = int(input("Up to: "))
            # Build the 7-boom list for 1..n and print it

        """,
        solution="""
            n = int(input("Up to: "))
            result = ["BOOM" if i % 7 == 0 or "7" in str(i) else i for i in range(1, n + 1)]
            print(result)
        """,
        tests=[
            dict(stdin=["8"], contains=["[1, 2, 3, 4, 5, 6, 'BOOM', 8]"]),
            dict(stdin=["17"], contains=["[1, 2, 3, 4, 5, 6, 'BOOM', 8, 9, 10, 11, 12, 13, 'BOOM', 15, 16, 'BOOM']"]),
            dict(stdin=["1"], contains=["[1]"]),
        ],
        prompt="""
            The lecture's game: count from 1 to `n`, but replace any number that is divisible by 7 **or** contains the digit 7 with `"BOOM"`. Print the resulting list.

            ```text
            Up to: 17
            [1, 2, 3, 4, 5, 6, 'BOOM', 8, 9, 10, 11, 12, 13, 'BOOM', 15, 16, 'BOOM']
            ```

            Try it with a normal loop first, then as a one-line list comprehension.
        """,
        hints=["`\"7\" in str(i)` checks for the digit.", "In a comprehension, a conditional **expression** goes at the front: `[A if cond else B for i in ...]`."],
        explanation="""
            `range(1, n + 1)` covers 1 to `n`. The conditional expression `"BOOM" if ... else i` picks the item; it sits at the front of the comprehension because it chooses a value rather than filtering items out.
        """,
    ),
    dict(
        id="l05-tuple-predict",
        title="Tuples can't change",
        kind="predict", level="warm-up", lecture=5, order=4, topics=["tuples", "immutability"],
        code="""
            t = (1, 2, 3)
            print(t[1:], len(t), 2 in t)
            single = (5,)
            not_tuple = (5)
            print(type(single).__name__, type(not_tuple).__name__)
            t[0] = 10
            print("changed")
        """,
        output="""
            (2, 3) 3 True
            tuple int
            TypeError: 'tuple' object does not support item assignment
        """,
        prompt="""
            Predict the output. If the program crashes, write the error's last line (e.g. `NameError: ...`) as the final line of your answer.
        """,
        hints=["A one-item tuple needs a trailing comma.", "Tuples are immutable."],
        explanation="""
            Slicing a tuple gives a tuple. `(5,)` is a tuple but `(5)` is just `5` in brackets. Assigning to `t[0]` crashes with a `TypeError` because tuples can't be changed, so `changed` is never printed.
        """,
    ),
    dict(
        id="l05-all-any",
        title="Did everyone pass?",
        kind="write", level="core", lecture=5, order=5, topics=["any", "all", "comprehension"],
        starter=READ_NUMS + "# Print whether ALL grades are passes (>= 56) and whether ANY grade is 100.\n\n",
        solution=READ_NUMS + """
            print("All passed:", all(g >= 56 for g in nums))
            print("Someone got 100:", any(g == 100 for g in nums))
        """.replace("            ", ""),
        tests=[
            dict(stdin=["60 70 100"], contains=["All passed: True", "Someone got 100: True"]),
            dict(stdin=["55 90"], contains=["All passed: False", "Someone got 100: False"]),
            dict(stdin=["56"], contains=["All passed: True", "Someone got 100: False"]),
        ],
        prompt="""
            For a list of grades, print whether **all** of them are passes (56 or more) and whether **any** grade is exactly 100.

            ```text
            Numbers, separated by spaces: 60 70 100
            All passed: True
            Someone got 100: True
            ```
        """,
        hints=["`all(...)` and `any(...)` take a list (or a comprehension) of booleans."],
        explanation="""
            `all(g >= 56 for g in nums)` is `True` only if every comparison is `True`; `any` needs just one. Both stop early as soon as the answer is known.
        """,
    ),
    # ------------------------------------------------------------ Lecture 6
    dict(
        id="l06-rectangle-area",
        title="Your first function",
        kind="write", level="warm-up", lecture=6, order=1, topics=["def", "return"],
        starter="""
            def area(width, height):
                # return the area of the rectangle
                pass


            print(area(3, 4))
        """,
        solution="""
            def area(width, height):
                return width * height


            print(area(3, 4))
        """,
        tests=[
            dict(call="area(3, 4)", expect="12"),
            dict(call="area(2.5, 2)", expect="5.0"),
            dict(call="area(0, 7)", expect="0"),
        ],
        prompt="""
            Complete `area(width, height)` so it **returns** the area of a rectangle. The tests call your function directly, e.g. `area(3, 4)` must give `12`.
        """,
        hints=["Replace `pass` with a `return` statement."],
        explanation="""
            A function hands its result back with `return`. The caller decides what to do with it: print it, store it, or use it in another calculation.
        """,
    ),
    dict(
        id="l06-fix-print-return",
        title="Print is not return",
        kind="fix", level="warm-up", lecture=6, order=2, topics=["return", "None"],
        starter="""
            def average(nums):
                print(sum(nums) / len(nums))


            result = average([4, 6, 8])
            print("Double the average:", result * 2)
        """,
        solution="""
            def average(nums):
                return sum(nums) / len(nums)


            result = average([4, 6, 8])
            print("Double the average:", result * 2)
        """,
        tests=[
            dict(call="average([4, 6, 8])", expect="6.0"),
            dict(call="average([1, 2])", expect="1.5"),
            dict(name="the main program prints 12.0", contains=["Double the average: 12.0"]),
        ],
        prompt="""
            **Run** this program. The average appears, then it crashes. Fix the function so the program works.
        """,
        hints=["What does a function return if it never says `return`?"],
        explanation="""
            A function without `return` returns `None`. The function **printed** 6.0 but handed back `None`, and `None * 2` is a `TypeError`. This is the single most common bug in exam answers: if the question says "returns", use `return`.
        """,
    ),
    dict(
        id="l06-is-prime",
        title="is_prime(n)",
        kind="write", level="core", lecture=6, order=3, topics=["functions", "loops", "early return"], mock=True,
        starter="""
            def is_prime(n):
                pass


            print([x for x in range(20) if is_prime(x)])
        """,
        solution="""
            def is_prime(n):
                if n < 2:
                    return False
                d = 2
                while d * d <= n:
                    if n % d == 0:
                        return False
                    d += 1
                return True


            print([x for x in range(20) if is_prime(x)])
        """,
        tests=[
            dict(call="is_prime(2)", expect="True"),
            dict(call="is_prime(13)", expect="True"),
            dict(call="is_prime(1)", expect="False"),
            dict(call="is_prime(0)", expect="False"),
            dict(call="is_prime(49)", expect="False"),
            dict(call="is_prime(97)", expect="True"),
            dict(call="[x for x in range(30) if is_prime(x)]", expect="[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"),
        ],
        prompt="""
            Write `is_prime(n)` that returns `True` if `n` is prime and `False` otherwise. Remember 0 and 1 are **not** prime.
        """,
        hints=[
            "Handle `n < 2` first.",
            "Try every divisor from 2 upwards; if one divides `n` exactly, return `False` straight away.",
            "Only return `True` **after** the loop has checked every divisor.",
        ],
        explanation="""
            Return `False` the moment a divisor is found; reaching the end of the loop means none was found, so return `True` **after** the loop. Putting `return True` inside the loop (in an `else`) is a classic mistake: it would decide after checking only one divisor. Checking `d * d <= n` is enough, as the lecture's appendix shows.
        """,
    ),
    dict(
        id="l06-scope-predict",
        title="Whose x is it?",
        kind="predict", level="core", lecture=6, order=4, topics=["scope", "parameters"],
        code="""
            x = 10

            def change(x):
                x = x + 5
                return x

            def show():
                print("inside:", x)

            y = change(x)
            print(x, y)
            show()
            nums = [1, 2]

            def grow(lst):
                lst.append(3)

            grow(nums)
            print(nums)
        """,
        output="""
            10 15
            inside: 10
            [1, 2, 3]
        """,
        prompt="""
            Predict the output. This is the kind of scope question the 2022 papers asked: say what prints and **why**.
        """,
        hints=["A parameter is a new local variable: assigning to it doesn't touch the global `x`.", "A list passed to a function is the **same** list, so `append` changes the caller's list."],
        explanation="""
            Inside `change`, `x` is a local parameter: `x = x + 5` rebinds the local name only, so the global `x` stays 10 and `y` is 15. `show` has no local `x`, so it reads the global one. But `grow` receives the same list object as `nums` and **mutates** it with `append`, so the change is visible outside.
        """,
    ),
    dict(
        id="l06-count-vowels",
        title="count_vowels(s)",
        kind="write", level="warm-up", lecture=6, order=5, topics=["functions", "strings", "in"],
        starter="""
            def count_vowels(s):
                pass
        """,
        solution="""
            def count_vowels(s):
                count = 0
                for ch in s.lower():
                    if ch in "aeiou":
                        count += 1
                return count
        """,
        tests=[
            dict(call='count_vowels("banana")', expect="3"),
            dict(call='count_vowels("SKY")', expect="0"),
            dict(call='count_vowels("Education")', expect="5"),
            dict(call='count_vowels("")', expect="0"),
        ],
        prompt="""
            Return how many vowels (`a e i o u`, upper or lower case) the string `s` contains.
        """,
        hints=["`ch in \"aeiou\"` tests whether a character is a vowel.", "Convert to lower case first so `E` counts too."],
        explanation="""
            Loop over the characters, count the ones that are `in "aeiou"`. Lower-casing once at the start handles capitals. (One-line version: `sum(1 for ch in s.lower() if ch in "aeiou")`.)
        """,
    ),
    dict(
        id="l06-digit-functions",
        title="Digit helpers and a main program",
        kind="write", level="exam", lecture=6, order=6, topics=["functions", "%", "//", "main program"], mock=True,
        starter="""
            def count_digits(n):
                pass


            def reverse_number(n):
                pass
        """,
        solution="""
            def count_digits(n):
                n = abs(n)
                count = 1
                while n >= 10:
                    n //= 10
                    count += 1
                return count


            def reverse_number(n):
                result = 0
                while n > 0:
                    result = result * 10 + n % 10
                    n //= 10
                return result
        """,
        tests=[
            dict(call="count_digits(7)", expect="1"),
            dict(call="count_digits(12345)", expect="5"),
            dict(call="count_digits(0)", expect="1"),
            dict(call="count_digits(-904)", expect="3"),
            dict(call="reverse_number(1234)", expect="4321"),
            dict(call="reverse_number(120)", expect="21"),
            dict(call="reverse_number(5)", expect="5"),
            dict(name="no strings allowed", check="""
                import inspect
                src = inspect.getsource(reverse_number) + inspect.getsource(count_digits)
                assert "str(" not in src, "Solve it with // and %, not str()"
            """),
        ],
        prompt="""
            Exam-style, two parts. Use arithmetic only (no `str`):

            1. `count_digits(n)` returns how many digits the integer `n` has. `count_digits(0)` is 1, and a minus sign isn't a digit.
            2. `reverse_number(n)` returns a positive integer with its digits reversed: `reverse_number(1234)` is `4321`, and `reverse_number(120)` is `21`.
        """,
        hints=[
            "`n // 10` drops the last digit; keep doing it while `n >= 10` and count the steps.",
            "Build the reversed number with `result = result * 10 + n % 10`.",
        ],
        explanation="""
            Both functions peel digits off the right with `% 10` and `// 10`. Counting with `while n >= 10` (and starting the count at 1) makes 0 count as one digit; `abs` handles negatives. Reversing builds the new number by shifting left (`* 10`) and adding the next digit.
        """,
    ),
    dict(
        id="l06-factorial-parsons",
        title="Factorial function",
        kind="parsons", level="warm-up", lecture=6, order=7, topics=["functions", "for", "range"],
        solution="""
            def factorial(n):
                result = 1
                for i in range(2, n + 1):
                    result *= i
                return result
        """,
        distractors=["        return result", "    result = 0"],
        tests=[
            dict(call="factorial(5)", expect="120"),
            dict(call="factorial(0)", expect="1"),
            dict(call="factorial(1)", expect="1"),
        ],
        prompt="""
            Order the lines to make `factorial(n)`, which returns $n! = 1 \\times 2 \\times \\dots \\times n$ (and `factorial(0)` is 1). Two lines don't belong.
        """,
        hints=["What should the result start at so that multiplying doesn't wipe it out?", "`return` belongs after the loop, at the function's indentation level."],
        explanation="""
            A product accumulator starts at 1 (starting at 0 would make everything 0). The loop multiplies in 2 to `n`, and `return` sits **after** the loop. Indented inside the loop, it would return after the first multiplication.
        """,
    ),
    dict(
        id="l06-sort-key-fill",
        title="Sort by length with a lambda",
        kind="fill", level="core", lecture=6, order=8, topics=["lambda", "sorted", "key", "map/filter"],
        starter="""
            words = ["kiwi", "fig", "banana", "apple"]
            by_length = sorted(words, key=___)
            print(by_length)
            long_words = list(___(lambda w: len(w) > 4, words))
            print(long_words)
            lengths = list(map(___, words))
            print(lengths)
        """,
        solution="""
            words = ["kiwi", "fig", "banana", "apple"]
            by_length = sorted(words, key=lambda w: len(w))
            print(by_length)
            long_words = list(filter(lambda w: len(w) > 4, words))
            print(long_words)
            lengths = list(map(len, words))
            print(lengths)
        """,
        tests=[dict(stdout="['fig', 'kiwi', 'apple', 'banana']\n['banana', 'apple']\n[4, 3, 6, 5]\n")],
        prompt="""
            Fill the blanks so the program prints:

            ```text
            ['fig', 'kiwi', 'apple', 'banana']
            ['banana', 'apple']
            [4, 3, 6, 5]
            ```
        """,
        hints=["`key=` takes a function that gives each item's sort value: `lambda w: len(w)` (or just `len`).", "`filter` keeps items where the function returns `True`; `map` applies a function to every item."],
        explanation="""
            Functions are values, so you can pass them to `sorted`, `filter` and `map`. `key=len` and `key=lambda w: len(w)` are equivalent.
        """,
    ),
]

if __name__ == "__main__":
    write_all(EX)
