from emit import write_all

EX = [
    # ------------------------------------------------------------ Lecture 1
    dict(
        id="l01-print-predict",
        title="What does print show?",
        kind="predict", level="warm-up", lecture=1, order=1, topics=["print", "arithmetic"],
        code="""
            print("Total:", 3 + 4)
            print("3 + 4")
            print(10 / 4, 10 // 4)
            print("ab" * 3)
        """,
        output="""
            Total: 7
            3 + 4
            2.5 2
            ababab
        """,
        prompt="""
            Read the code and predict **exactly** what it prints, line by line. Then check.

            Watch for: what's inside quotes versus what Python calculates, the two kinds of division, and what `*` does to text.
        """,
        hints=[
            "Anything in quotes is printed as it is: `\"3 + 4\"` is text, not a sum.",
            "`/` always gives a float (`2.5`); `//` throws away the fractional part.",
        ],
        explanation="""
            `print` separates its arguments with a space. `"3 + 4"` is a string, so it's printed letter for letter. `10 / 4` is true division and always gives a float; `10 // 4` is floor division. `"ab" * 3` repeats the string.
        """,
    ),
    dict(
        id="l01-greeting",
        title="Greet the user",
        kind="write", level="warm-up", lecture=1, order=2, topics=["input", "print", "type casting"],
        starter="""
            # Ask for a name and a birth year, then print the greeting.
            name = input("Name: ")

        """,
        solution="""
            name = input("Name: ")
            year = int(input("Birth year: "))
            age = 2026 - year
            print("Hi", name + "!", "In 2026 you turn", age)
        """,
        tests=[
            dict(stdin=["Dana", "2006"], contains=["Hi Dana!", "In 2026 you turn 20"]),
            dict(stdin=["Omer", "1999"], contains=["Hi Omer!", "In 2026 you turn 27"]),
        ],
        prompt="""
            Write a program that asks for the user's **name** and **birth year**, then prints a greeting with the age they turn in 2026:

            ```text
            Name: Dana
            Birth year: 2006
            Hi Dana! In 2026 you turn 20
            ```

            Press **Run** to try it yourself (you'll be asked to type), then **Check** to run the tests.
        """,
        hints=[
            "`input()` always returns **text**. Convert the year with `int(...)` before doing maths with it.",
            "`print(\"Hi\", name + \"!\", ...)` glues the `!` straight onto the name, with commas adding spaces elsewhere.",
        ],
        explanation="""
            `input` returns a string, so `int(input(...))` turns the year into a number you can subtract. `name + "!"` joins two strings with no space; the commas in `print` add the spaces between the other parts.
        """,
    ),
    dict(
        id="l01-fix-next-year",
        title="Next year's age",
        kind="fix", level="warm-up", lecture=1, order=3, topics=["input", "type casting"],
        starter="""
            age = input("How old are you? ")
            print("Next year you will be", age + 1)
        """,
        solution="""
            age = int(input("How old are you? "))
            print("Next year you will be", age + 1)
        """,
        tests=[
            dict(stdin=["19"], contains=["Next year you will be 20"]),
            dict(stdin=["7"], contains=["Next year you will be 8"]),
        ],
        prompt="""
            This program should print the user's age next year, but it crashes. **Run** it, read the error, and fix it.
        """,
        hints=["Read the last line of the error: Python can't add a number to a string. What type does `input` return?"],
        explanation="""
            `input` returns a `str`, and `"19" + 1` mixes a string with an int, which raises a `TypeError`. Converting with `int(...)` straight away makes `age` a number.
        """,
    ),
    dict(
        id="l01-fill-celsius",
        title="Celsius to Fahrenheit",
        kind="fill", level="warm-up", lecture=1, order=4, topics=["input", "type casting", "arithmetic"],
        starter="""
            c = ___(input("Degrees Celsius: "))
            f = c * ___ + 32
            print(c, "C is", ___, "F")
        """,
        solution="""
            c = float(input("Degrees Celsius: "))
            f = c * 9 / 5 + 32
            print(c, "C is", f, "F")
        """,
        tests=[
            dict(stdin=["100"], contains=["100.0 C is 212.0 F"]),
            dict(stdin=["37.5"], contains=["37.5 C is 99.5 F"]),
        ],
        prompt="""
            Fill in the three blanks so the program converts Celsius to Fahrenheit using $F = C \\times \\frac{9}{5} + 32$. It must accept decimals like `37.5`.
        """,
        hints=["Decimals need `float`, not `int`.", "`9 / 5` is 1.8. Either works in the second blank."],
        explanation="""
            `float(...)` accepts `"37.5"` (while `int` would crash on it). The formula is `c * 9 / 5 + 32`, and the last blank is the variable holding the result, `f`.
        """,
    ),
    # ------------------------------------------------------------ Lecture 2
    dict(
        id="l02-operators-predict",
        title="Division, remainder, power",
        kind="predict", level="warm-up", lecture=2, order=1, topics=["arithmetic", "precedence"],
        code="""
            print(17 // 5, 17 % 5)
            print(2 ** 3 ** 2)
            print(-7 // 2)
            print(1 + 2 * 3 ** 2)
            print(round(2.675, 2), int(3.99))
        """,
        output="""
            3 2
            512
            -4
            19
            2.67 3
        """,
        prompt="""
            Predict each line. Three of them catch people out in exams: the power line, the negative floor division, and the rounding.
        """,
        hints=[
            "`**` groups from the right: `2 ** 3 ** 2` is `2 ** 9`.",
            "`//` rounds **down** (towards minus infinity), not towards zero.",
            "2.675 can't be stored exactly as a float; it's really 2.67499999...",
        ],
        explanation="""
            `17 // 5` is 3 and `17 % 5` is 2. Powers are right-associative, so `2 ** 3 ** 2 = 2 ** 9 = 512`. `-7 // 2` is `-3.5` floored to `-4`. Precedence: `**` before `*` before `+`, so `1 + 2 * 9 = 19`. `round(2.675, 2)` gives `2.67` because of float representation, and `int()` truncates `3.99` to `3`.
        """,
    ),
    dict(
        id="l02-digit-sum",
        title="Sum of a 3-digit number's digits",
        kind="write", level="core", lecture=2, order=2, topics=["//", "%", "input"], mock=True,
        starter="""
            n = int(input("A 3-digit number: "))
            # Find the hundreds, tens and units digits using // and %

        """,
        solution="""
            n = int(input("A 3-digit number: "))
            hundreds = n // 100
            tens = n // 10 % 10
            units = n % 10
            print("Digit sum:", hundreds + tens + units)
        """,
        tests=[
            dict(stdin=["472"], contains=["Digit sum: 13"]),
            dict(stdin=["100"], contains=["Digit sum: 1"]),
            dict(stdin=["999"], contains=["Digit sum: 27"]),
        ],
        prompt="""
            Read a 3-digit number and print the sum of its digits, **using only arithmetic** (`//` and `%`, no strings):

            ```text
            A 3-digit number: 472
            Digit sum: 13
            ```
        """,
        hints=[
            "`n % 10` is the last digit. `n // 10` chops the last digit off.",
            "The tens digit is the last digit of `n // 10`.",
        ],
        explanation="""
            `n // 100` gives the hundreds digit, `n // 10 % 10` the tens, and `n % 10` the units. Digit tricks with `//` and `%` come up again and again in the exams (2022 Moed A, the undated practice paper).
        """,
    ),
    dict(
        id="l02-initials",
        title="Initials from a full name",
        kind="write", level="core", lecture=2, order=3, topics=["strings", "indexing", "find", "upper"],
        starter="""
            full = input("Full name: ")

        """,
        solution="""
            full = input("Full name: ")
            space = full.find(" ")
            first = full[0]
            last = full[space + 1]
            print("Initials:", first.upper() + "." + last.upper() + ".")
        """,
        tests=[
            dict(stdin=["dana levi"], contains=["Initials: D.L."]),
            dict(stdin=["Yossi Cohen"], contains=["Initials: Y.C."]),
            dict(stdin=["a b"], contains=["Initials: A.B."]),
        ],
        prompt="""
            Read a first and last name separated by **one space** and print the initials in capitals:

            ```text
            Full name: dana levi
            Initials: D.L.
            ```
        """,
        hints=[
            "`full.find(\" \")` gives the index of the space.",
            "The last name's first letter is the character right **after** the space.",
        ],
        explanation="""
            `find` returns the position of the space, so `full[space + 1]` is the first letter of the surname. `.upper()` returns a new capitalised string; strings are never changed in place.
        """,
    ),
    dict(
        id="l02-slicing-predict",
        title="Indexing and slicing",
        kind="predict", level="core", lecture=2, order=4, topics=["strings", "slicing"],
        code="""
            s = "Computational"
            print(s[0], s[-1], len(s))
            print(s[2:5])
            print(s[:4] + s[-3:])
            print(s[::3])
            print(s[::-1][:4])
        """,
        output="""
            C l 13
            mpu
            Compnal
            Cpaol
            lano
        """,
        prompt="""
            Predict the output. Write out the indices under the letters if it helps: `C=0, o=1, m=2, ...`
        """,
        hints=[
            "A slice `s[a:b]` includes index `a` but stops **before** `b`.",
            "`s[::3]` takes every third letter starting at index 0.",
        ],
        explanation="""
            Number the letters: `C0 o1 m2 p3 u4 t5 a6 t7 i8 o9 n10 a11 l12`. `s[2:5]` is indices 2, 3, 4: `mpu`. `s[:4]` is `Comp` and `s[-3:]` is `nal`, so together `Compnal`. `s[::3]` takes indices 0, 3, 6, 9, 12: `Cpaol`. `s[::-1]` reverses the string to `lanoitatupmoC`, and `[:4]` keeps the first four letters, `lano`.
        """,
    ),
    dict(
        id="l02-fill-swap-case",
        title="Shout and whisper",
        kind="fill", level="warm-up", lecture=2, order=5, topics=["strings", "methods", "len"],
        starter="""
            word = input("A word: ")
            print(word.___())
            print(word.___())
            print("It has", ___(word), "letters")
            print("Starts with a?", word.___("a"))
        """,
        solution="""
            word = input("A word: ")
            print(word.upper())
            print(word.lower())
            print("It has", len(word), "letters")
            print("Starts with a?", word.startswith("a"))
        """,
        tests=[
            dict(stdin=["apple"], stdout="A word: APPLE\napple\nIt has 5 letters\nStarts with a? True\n"),
            dict(stdin=["Banana"], stdout="A word: BANANA\nbanana\nIt has 6 letters\nStarts with a? False\n"),
        ],
        prompt="""
            Fill the blanks so the program prints the word in capitals, then in lower case, then its length, then whether it starts with `a`:

            ```text
            A word: apple
            APPLE
            apple
            It has 5 letters
            Starts with a? True
            ```
        """,
        hints=["The methods are `upper`, `lower` and `startswith`; the length is a built-in function, not a method."],
        explanation="""
            Methods are called with a dot (`word.upper()`), while `len` is a built-in function that takes the string as an argument. `startswith` returns a boolean.
        """,
    ),
    # ------------------------------------------------------------ Lecture 3
    dict(
        id="l03-even-odd",
        title="Even or odd",
        kind="write", level="warm-up", lecture=3, order=1, topics=["if/else", "%"],
        starter="""
            n = int(input("A whole number: "))

        """,
        solution="""
            n = int(input("A whole number: "))
            if n % 2 == 0:
                print(n, "is even")
            else:
                print(n, "is odd")
        """,
        tests=[
            dict(stdin=["4"], contains=["4 is even"]),
            dict(stdin=["7"], contains=["7 is odd"]),
            dict(stdin=["0"], contains=["0 is even"]),
            dict(stdin=["-3"], contains=["-3 is odd"]),
        ],
        prompt="""
            Read a whole number and print whether it is even or odd, e.g. `4 is even` or `7 is odd`.
        """,
        hints=["A number is even when the remainder after dividing by 2 is 0: `n % 2 == 0`."],
        explanation="""
            `%` gives the remainder. Note `==` (compare) in the condition, not `=` (assign), and the colon at the end of the `if` and `else` lines.
        """,
    ),
    dict(
        id="l03-grade-letter",
        title="Score to letter grade",
        kind="write", level="core", lecture=3, order=2, topics=["if/elif/else", "validation"], mock=True,
        starter="""
            score = int(input("Score (0-100): "))

        """,
        solution="""
            score = int(input("Score (0-100): "))
            if score < 0 or score > 100:
                print("Invalid score")
            elif score >= 90:
                print("Grade: A")
            elif score >= 80:
                print("Grade: B")
            elif score >= 70:
                print("Grade: C")
            elif score >= 60:
                print("Grade: D")
            else:
                print("Grade: F")
        """,
        tests=[
            dict(stdin=["95"], contains=["Grade: A"]),
            dict(stdin=["90"], contains=["Grade: A"]),
            dict(stdin=["89"], contains=["Grade: B"]),
            dict(stdin=["70"], contains=["Grade: C"]),
            dict(stdin=["60"], contains=["Grade: D"]),
            dict(stdin=["12"], contains=["Grade: F"]),
            dict(stdin=["101"], contains=["Invalid score"]),
            dict(stdin=["-5"], contains=["Invalid score"]),
        ],
        prompt="""
            Read a score and print its letter grade: 90 and above is `A`, 80 to 89 `B`, 70 to 79 `C`, 60 to 69 `D`, below 60 `F`. Print `Invalid score` for anything outside 0 to 100.

            ```text
            Score (0-100): 85
            Grade: B
            ```
        """,
        hints=[
            "Check the invalid case **first**, then go from the highest grade down.",
            "With `elif`, only the first true branch runs, so after `score >= 90` fails you already know the score is below 90.",
        ],
        explanation="""
            An `if / elif / else` ladder checks conditions top to bottom and runs only the first true branch, so each test only needs a lower bound. Exam fare and discount questions (2025 Moed A, 2023 Moed B) are exactly this shape.
        """,
    ),
    dict(
        id="l03-fix-countdown",
        title="The countdown that never ends",
        kind="fix", level="warm-up", lecture=3, order=3, topics=["while", "infinite loops"],
        starter="""
            n = int(input("Count down from: "))
            while n > 0:
                print(n)
            print("Liftoff!")
        """,
        solution="""
            n = int(input("Count down from: "))
            while n > 0:
                print(n)
                n -= 1
            print("Liftoff!")
        """,
        tests=[
            dict(stdin=["3"], stdout="Count down from: 3\n2\n1\nLiftoff!\n"),
            dict(stdin=["1"], stdout="Count down from: 1\nLiftoff!\n"),
        ],
        prompt="""
            This countdown should print `3`, `2`, `1`, then `Liftoff!`. **Run** it and see what happens (press **Stop** if it runs away), then fix it.
        """,
        hints=["Inside a `while` loop, something must change so that the condition eventually becomes `False`."],
        explanation="""
            Nothing inside the loop changed `n`, so `n > 0` stayed `True` forever. `n -= 1` (short for `n = n - 1`) moves the loop towards its end. Every `while` loop needs a step like this.
        """,
    ),
    dict(
        id="l03-loop-predict",
        title="break and continue",
        kind="predict", level="core", lecture=3, order=4, topics=["while", "break", "continue"],
        code="""
            i = 0
            while i < 10:
                i += 1
                if i % 3 == 0:
                    continue
                if i == 8:
                    break
                print(i, end=" ")
            print("done")
        """,
        output="1 2 4 5 7 done",
        prompt="""
            Predict the output. `end=" "` makes `print` finish with a space instead of a new line.
        """,
        hints=["`continue` jumps straight back to the condition; `break` leaves the loop completely.", "Where is `i` increased: before or after the checks?"],
        explanation="""
            `i` goes up **before** the checks, so the loop sees 1 to 8. Multiples of 3 (3 and 6) hit `continue` and aren't printed. At 8, `break` ends the loop before printing. Then `done` is printed after the spaces.
        """,
    ),
    dict(
        id="l03-validate-range",
        title="Ask until the input is valid",
        kind="write", level="exam", lecture=3, order=5, topics=["while", "validation", "input"], mock=True,
        starter="""
            # Keep asking until the user types a number from 1 to 10.

        """,
        solution="""
            n = int(input("Pick a number from 1 to 10: "))
            while n < 1 or n > 10:
                print("Out of range, try again.")
                n = int(input("Pick a number from 1 to 10: "))
            print("Thanks, you chose", n)
        """,
        tests=[
            dict(stdin=["5"], contains=["Thanks, you chose 5"]),
            dict(stdin=["0", "11", "7"], contains=["Out of range, try again.", "Thanks, you chose 7"]),
            dict(stdin=["-1", "-2", "1"], contains=["Thanks, you chose 1"]),
        ],
        prompt="""
            Ask for a number from 1 to 10. While the number is outside that range, print `Out of range, try again.` and ask again. When it's valid, print `Thanks, you chose N`.

            ```text
            Pick a number from 1 to 10: 0
            Out of range, try again.
            Pick a number from 1 to 10: 11
            Out of range, try again.
            Pick a number from 1 to 10: 7
            Thanks, you chose 7
            ```

            Validation loops like this appear in five of the seven past papers.
        """,
        hints=[
            "Ask once **before** the loop, and again at the **end** of the loop body.",
            "The loop condition describes a **bad** answer: `n < 1 or n > 10`.",
        ],
        explanation="""
            The pattern is: read, `while` invalid: complain and read again, then use the value. The condition must use `or` (the number is bad if it's too small **or** too big).
        """,
    ),
    dict(
        id="l03-sentinel-total",
        title="Add numbers until 0",
        kind="write", level="core", lecture=3, order=6, topics=["while", "sentinel", "accumulator"],
        starter="""
            total = 0
            # Read numbers until the user types 0, then print the total and the count

        """,
        solution="""
            total = 0
            count = 0
            n = int(input("Number (0 to stop): "))
            while n != 0:
                total += n
                count += 1
                n = int(input("Number (0 to stop): "))
            print("Total:", total)
            print("Count:", count)
        """,
        tests=[
            dict(stdin=["5", "3", "-2", "0"], contains=["Total: 6", "Count: 3"]),
            dict(stdin=["0"], contains=["Total: 0", "Count: 0"]),
            dict(stdin=["10", "0"], contains=["Total: 10", "Count: 1"]),
        ],
        prompt="""
            Read whole numbers until the user types `0` (the **sentinel**, which isn't counted). Then print the total and how many numbers were entered:

            ```text
            Number (0 to stop): 5
            Number (0 to stop): 3
            Number (0 to stop): -2
            Number (0 to stop): 0
            Total: 6
            Count: 3
            ```
        """,
        hints=["Two accumulators: `total` adds each number, `count` adds 1 each time.", "Read the first number before the loop so the condition has something to test."],
        explanation="""
            This is the sentinel loop from the lecture: read before the loop, process and re-read inside it. Because 0 is checked in the condition before it's added, it never affects the total or count.
        """,
    ),
]

if __name__ == "__main__":
    write_all(EX)
