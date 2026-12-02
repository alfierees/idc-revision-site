"""Guided projects for Computational Thinking & Python.

Each project is one program built in stages. Every stage has a task, hints,
tests, and the whole program as it should look after that stage. Tests are
cumulative on the site: a stage passes when its own tests and all earlier
stages' tests pass. Function tests (`call`) feed their `stdin` to the call, not
to the program's main part, so the main program can grow without breaking
them. Writes src/content/practice-projects/<subject>/<id>.md.
Run: `python3 scripts/practice/projects.py`.
"""

import os
import textwrap

import yaml

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "content", "practice-projects",
                    "computational-thinking-python")


class Literal(str):
    pass


yaml.add_representer(Literal, lambda d, v: d.represent_scalar("tag:yaml.org,2002:str", v, style="|"))


def lit(s):
    s = textwrap.dedent(s).strip("\n") + "\n"
    return Literal(s)


def clean(v):
    if isinstance(v, dict):
        return {k: clean(x) for k, x in v.items()}
    if isinstance(v, list):
        return [clean(x) for x in v]
    if isinstance(v, str) and "\n" in v:
        return lit(v)
    if isinstance(v, str):
        return textwrap.dedent(v).strip()
    return v


GRADES_1 = """
    def letter(score):
        if score >= 90:
            return "A"
        elif score >= 80:
            return "B"
        elif score >= 70:
            return "C"
        elif score >= 60:
            return "D"
        else:
            return "F"
"""

GRADES_2 = GRADES_1 + """

    def read_scores():
        scores = []
        while True:
            score = int(input("Score (-1 to finish): "))
            if score == -1:
                return scores
            if 0 <= score <= 100:
                scores.append(score)
            else:
                print("Scores must be between 0 and 100")
"""

GRADES_3 = GRADES_2 + """

    def summary(scores):
        average = sum(scores) / len(scores)
        return round(average, 1), max(scores), min(scores)
"""

GRADES_4 = GRADES_3 + """

    def letter_counts(scores):
        counts = {}
        for s in scores:
            g = letter(s)
            counts[g] = counts.get(g, 0) + 1
        return counts


    scores = read_scores()
    if len(scores) == 0:
        print("No scores entered")
    else:
        average, highest, lowest = summary(scores)
        print("Average:", average)
        print("Highest:", highest)
        print("Lowest:", lowest)
        counts = letter_counts(scores)
        for g in "ABCDF":
            print(g + ":", counts.get(g, 0))
"""

QUIZ_1 = """
    def ask(question, answer):
        reply = input(question + " ")
        if reply.strip().lower() == answer.lower():
            print("Correct!")
            return True
        print("Not quite, the answer is", answer)
        return False
"""

QUIZ_2 = QUIZ_1 + """

    QUESTIONS = [
        ("What is the capital of France?", "Paris"),
        ("How many sides does a hexagon have?", "6"),
        ("Which keyword defines a function in Python?", "def"),
    ]


    def run_quiz(questions):
        score = 0
        for question, answer in questions:
            if ask(question, answer):
                score += 1
        return score
"""

QUIZ_3 = QUIZ_2 + """

    def grade(score, total):
        percent = round(100 * score / total)
        if percent == 100:
            message = "Perfect!"
        elif percent >= 50:
            message = "Well done."
        else:
            message = "Keep practising."
        return f"You scored {score}/{total} ({percent}%). {message}"
"""

QUIZ_4 = QUIZ_3 + """

    def missed(questions, replies):
        wrong = []
        for (question, answer), reply in zip(questions, replies):
            if reply.strip().lower() != answer.lower():
                wrong.append(question)
        return wrong


    score = run_quiz(QUESTIONS)
    print(grade(score, len(QUESTIONS)))
"""

BUDGET_1 = """
    class Budget:
        def __init__(self, limit):
            self.limit = limit
            self.expenses = []

        def add(self, category, amount):
            if amount <= 0:
                return False
            self.expenses.append((category, amount))
            return True

        def total(self):
            return sum(amount for category, amount in self.expenses)
"""

BUDGET_2 = BUDGET_1 + """
        def remaining(self):
            return self.limit - self.total()

        def over_budget(self):
            return self.total() > self.limit
"""

BUDGET_3 = BUDGET_2 + """
        def by_category(self):
            totals = {}
            for category, amount in self.expenses:
                totals[category] = totals.get(category, 0) + amount
            return totals

        def biggest_category(self):
            totals = self.by_category()
            if not totals:
                return None
            return max(totals, key=totals.get)
"""

BUDGET_4 = BUDGET_3 + """

    def main():
        budget = Budget(float(input("Monthly budget: ")))
        while True:
            line = input("Expense as category,amount (or done): ")
            if line == "done":
                break
            parts = line.split(",")
            if len(parts) != 2:
                print("Please type it like food,12.5")
                continue
            try:
                amount = float(parts[1])
            except ValueError:
                print("The amount must be a number")
                continue
            budget.add(parts[0].strip(), amount)
        print("Spent:", budget.total())
        print("Left:", budget.remaining())
        if budget.over_budget():
            print("Over budget!")
        print("Biggest category:", budget.biggest_category())


    main()
"""

SALES_SETUP = '''
    with open("sales.csv", "w") as f:
        f.write("date,product,quantity,price\\n")
        f.write("2025-01-02,apples,3,0.5\\n")
        f.write("2025-01-02,bread,1,2.2\\n")
        f.write("2025-01-03,apples,4,0.5\\n")
        f.write("2025-01-03,milk,2,1.1\\n")
        f.write("2025-01-04,bread,2,2.2\\n")
'''

SALES_1 = """
    def parse_line(line):
        date, product, quantity, price = line.strip().split(",")
        return date, product, int(quantity), float(price)
"""

SALES_2 = SALES_1 + """

    def read_sales(filename):
        sales = []
        with open(filename) as f:
            f.readline()  # skip the header
            for line in f:
                if line.strip():
                    sales.append(parse_line(line))
        return sales
"""

SALES_3 = SALES_2 + """

    def revenue_by_product(sales):
        totals = {}
        for date, product, quantity, price in sales:
            totals[product] = totals.get(product, 0) + quantity * price
        return totals
"""

SALES_4 = SALES_3 + """

    def write_report(totals, filename):
        with open(filename, "w") as f:
            for product in sorted(totals, key=totals.get, reverse=True):
                f.write(f"{product}: {totals[product]:.2f}\\n")


    try:
        sales = read_sales("sales.csv")
    except FileNotFoundError:
        print("sales.csv is missing")
    else:
        totals = revenue_by_product(sales)
        best = max(totals, key=totals.get)
        print("Best seller:", best)
        write_report(totals, "report.txt")
        print("Report written to report.txt")
"""

PROJECTS = [
    dict(id="01-grade-book", title="Grade book", order=1, level="warm-up", lectures=[3, 4, 6, 7],
         topics=["if/elif", "while loops", "lists", "functions", "dictionaries"],
         summary="Read a class's exam scores and print a report: average, highest, lowest and how many got each letter grade.",
         starter="""
            # Grade book
            # You'll build this program in four stages. Each stage adds one piece.

            def letter(score):
                # Return "A", "B", "C", "D" or "F" for a score from 0 to 100.
                pass
         """,
         stages=[
             dict(title="Score to letter",
                  task="""
                    Finish `letter(score)`. It returns `"A"` for 90 and above, `"B"` for 80 to 89, `"C"` for 70 to 79, `"D"` for 60 to 69 and `"F"` below 60.

                    Check the boundaries: 90 is an A, 89 is a B.
                  """,
                  hints=["Use `if` / `elif` / `else`, starting with the highest grade. Once one branch matches, the rest are skipped.",
                         "`if score >= 90: return \"A\"` then `elif score >= 80: return \"B\"` and so on."],
                  tests=[dict(call="letter(95)", expect="'A'"), dict(call="letter(90)", expect="'A'"),
                         dict(call="letter(89)", expect="'B'"), dict(call="letter(70)", expect="'C'"),
                         dict(call="letter(65)", expect="'D'"), dict(call="letter(59)", expect="'F'"),
                         dict(call="letter(0)", expect="'F'")],
                  solution=GRADES_1),
             dict(title="Read the scores",
                  task="""
                    Add a function `read_scores()` that keeps asking `Score (-1 to finish): ` and returns a list of the scores as integers. It stops when the user types `-1` (don't add the -1).

                    A score below 0 or above 100 isn't added: print `Scores must be between 0 and 100` and keep asking.
                  """,
                  hints=["A `while True:` loop with a `return` inside works well: return the list when you read -1.",
                         "Convert each input with `int(...)` before comparing it.",
                         "Check the range with `0 <= score <= 100`."],
                  tests=[dict(name="reads until -1", call="read_scores()", stdin=["80", "95", "-1"], expect="[80, 95]"),
                         dict(name="no scores", call="read_scores()", stdin=["-1"], expect="[]"),
                         dict(name="skips out-of-range scores", call="read_scores()", stdin=["150", "70", "-5", "-1"], expect="[70]")],
                  solution=GRADES_2),
             dict(title="Average, highest, lowest",
                  task="""
                    Add `summary(scores)`. It returns a tuple `(average, highest, lowest)`, with the average rounded to 1 decimal place.

                    For `[70, 85, 90]` it returns `(81.7, 90, 70)`.
                  """,
                  hints=["`sum`, `len`, `max` and `min` do most of the work.",
                         "Return several values with `return a, b, c`: that's a tuple.",
                         "`round(x, 1)` rounds to one decimal place."],
                  tests=[dict(call="summary([70, 85, 90])", expect="(81.7, 90, 70)"),
                         dict(call="summary([50])", expect="(50.0, 50, 50)")],
                  solution=GRADES_3),
             dict(title="The full report",
                  task="""
                    Add `letter_counts(scores)`, returning a dictionary of how many scores got each letter, for example `{"A": 1, "C": 2}` (only letters that appear).

                    Then write the main program at the bottom: read the scores, and if there are none print `No scores entered`. Otherwise print:

                    ```text
                    Average: 81.7
                    Highest: 90
                    Lowest: 70
                    A: 1
                    B: 1
                    C: 1
                    D: 0
                    F: 0
                    ```

                    Every letter is listed, even with a count of 0.
                  """,
                  hints=["Count with a dictionary: `counts[g] = counts.get(g, 0) + 1`.",
                         "Unpack the tuple: `average, highest, lowest = summary(scores)`.",
                         "Loop over the string `\"ABCDF\"` to print every letter, using `counts.get(g, 0)` for missing ones."],
                  tests=[dict(call="letter_counts([95, 72, 75, 40])", expect="{'A': 1, 'C': 2, 'F': 1}"),
                         dict(name="the full report", stdin=["70", "85", "90", "-1"],
                              contains=["Average: 81.7", "Highest: 90", "Lowest: 70", "A: 1", "B: 1", "C: 1", "D: 0", "F: 0"]),
                         dict(name="no scores", stdin=["-1"], contains=["No scores entered"])],
                  solution=GRADES_4),
         ],
         body="""
            ## Take it further

            - Ask for each student's **name** as well, store `(name, score)` pairs, and print who got the top score.
            - Print a little bar chart: `A: ***` with one star per student.
            - Save the scores to a file (Lecture 10) and load them again next time.
         """),
    dict(id="02-quiz-game", title="Quiz game", order=2, level="warm-up", lectures=[2, 3, 4, 5, 6],
         topics=["strings", "functions", "tuples", "for loops", "f-strings"],
         summary="A question-and-answer game: ask questions from a list, accept answers in any capitals, keep score and give a message at the end.",
         starter="""
            # Quiz game

            def ask(question, answer):
                # Ask the question, check the reply, return True or False.
                pass
         """,
         stages=[
             dict(title="One question",
                  task="""
                    Finish `ask(question, answer)`. It asks the question with `input` (the question plus a space), then:

                    - if the reply matches the answer, ignoring capitals and spaces around it, it prints `Correct!` and returns `True`;
                    - otherwise it prints `Not quite, the answer is` followed by the answer, and returns `False`.

                    So `ask("Capital of France?", "Paris")` accepts `paris` and `  PARIS `.
                  """,
                  hints=["`reply.strip()` removes spaces at the ends; `.lower()` makes the comparison ignore capitals.",
                         "Lower-case *both* sides: `reply.strip().lower() == answer.lower()`.",
                         "`print(\"Not quite, the answer is\", answer)` puts a space between the two parts for you."],
                  tests=[dict(name="right answer, odd capitals", call='ask("Capital of France?", "Paris")', stdin=["  pARis "], expect="True"),
                         dict(name="wrong answer", call='ask("Capital of France?", "Paris")', stdin=["London"], expect="False"),
                         dict(name="prints Correct!", call='ask("Capital of France?", "Paris")', stdin=["paris"], expect="True", contains=["Correct!"])],
                  solution=QUIZ_1),
             dict(title="A list of questions",
                  task="""
                    Below `ask`, make a list `QUESTIONS` of `(question, answer)` tuples (at least three: use your own!).

                    Then write `run_quiz(questions)`: it asks every question in the list using `ask` and returns how many were right.
                  """,
                  hints=["Unpack each tuple in the loop header: `for question, answer in questions:`.",
                         "`ask` returns True or False, so `if ask(question, answer): score += 1`."],
                  tests=[dict(name="all right", call='run_quiz([("2+2?", "4"), ("Colour of the sky?", "blue")])', stdin=["4", "Blue"], expect="2"),
                         dict(name="one right", call='run_quiz([("2+2?", "4"), ("Colour of the sky?", "blue")])', stdin=["5", "blue"], expect="1"),
                         dict(name="QUESTIONS has at least 3 pairs", check="""
                            assert isinstance(QUESTIONS, list) and len(QUESTIONS) >= 3, "Make QUESTIONS a list of at least 3 tuples."
                            assert all(len(q) == 2 for q in QUESTIONS), "Each item should be a (question, answer) pair."
                         """)],
                  solution=QUIZ_2),
             dict(title="The final message",
                  task="""
                    Write `grade(score, total)`. It returns a message like:

                    ```text
                    You scored 2/3 (67%). Well done.
                    ```

                    The percentage is rounded to a whole number. The last part is `Perfect!` for 100%, `Well done.` for 50% or more, and `Keep practising.` otherwise.
                  """,
                  hints=["`round(100 * score / total)` gives a whole-number percentage.",
                         "An f-string builds the message neatly: `f\"You scored {score}/{total} ({percent}%). {message}\"`."],
                  tests=[dict(call="grade(2, 3)", expect="'You scored 2/3 (67%). Well done.'"),
                         dict(call="grade(3, 3)", expect="'You scored 3/3 (100%). Perfect!'"),
                         dict(call="grade(1, 4)", expect="'You scored 1/4 (25%). Keep practising.'")],
                  solution=QUIZ_3),
             dict(title="Play it",
                  task="""
                    Add the main program at the bottom: run the quiz on `QUESTIONS` and print the message from `grade`.

                    Then one more function for revision: `missed(questions, replies)` takes the questions and a list of the replies given, and returns a list of the questions that were answered wrongly (same matching rules as `ask`).
                  """,
                  hints=["`score = run_quiz(QUESTIONS)` then `print(grade(score, len(QUESTIONS)))`.",
                         "`zip(questions, replies)` walks the two lists side by side: `for (question, answer), reply in zip(questions, replies):`."],
                  tests=[dict(call='missed([("2+2?", "4"), ("Sky?", "blue"), ("def?", "def")], ["4", "green", " DEF"])', expect="['Sky?']"),
                         dict(name="the game runs", stdin=["x", "x", "x", "x", "x", "x", "x", "x", "x", "x"], contains=["You scored 0/"])],
                  solution=QUIZ_4),
         ],
         body="""
            ## Take it further

            - Shuffle the questions each game with `random.shuffle` (Lecture 11).
            - Give a second chance: if the first reply is wrong, ask once more for half a point.
            - Load the questions from a file with one `question,answer` per line (Lecture 10).
         """),
    dict(id="03-budget-tracker", title="Budget tracker", order=3, level="core", lectures=[7, 9, 10],
         topics=["classes", "dictionaries", "exceptions", "input validation"],
         summary="A class that tracks spending against a monthly budget, totals it by category, and a menu program that survives bad input.",
         starter="""
            # Budget tracker

            class Budget:
                def __init__(self, limit):
                    # Store the limit and an empty list of expenses.
                    pass
         """,
         stages=[
             dict(title="The Budget class",
                  task="""
                    Finish the `Budget` class:

                    - `__init__(self, limit)` stores the monthly limit and starts an empty list of expenses;
                    - `add(self, category, amount)` stores the expense as a `(category, amount)` tuple and returns `True`. An amount of 0 or less isn't stored: return `False`;
                    - `total(self)` returns the sum of all amounts.
                  """,
                  hints=["Store things on `self`: `self.limit = limit` and `self.expenses = []`.",
                         "`self.expenses.append((category, amount))`: note the double brackets, it's one tuple.",
                         "In `total`, loop over the tuples and add up the second item, or use `sum(amount for category, amount in self.expenses)`."],
                  tests=[dict(name="add and total", check="""
                            b = Budget(500)
                            assert b.add("food", 20) is True, "add should return True"
                            b.add("rent", 300)
                            assert b.total() == 320, f"total() gave {b.total()}, expected 320"
                         """),
                         dict(name="rejects amounts of 0 or less", check="""
                            b = Budget(100)
                            assert b.add("food", 0) is False, "add should return False for 0"
                            assert b.add("food", -5) is False, "add should return False for a negative amount"
                            assert b.total() == 0, "rejected amounts must not be counted"
                         """),
                         dict(name="new budget is empty", check="""
                            assert Budget(50).total() == 0
                         """)],
                  solution=BUDGET_1),
             dict(title="How much is left?",
                  task="""
                    Add two methods:

                    - `remaining(self)`: the limit minus what's been spent;
                    - `over_budget(self)`: `True` if more than the limit has been spent.
                  """,
                  hints=["Reuse `self.total()` instead of adding everything up again."],
                  tests=[dict(name="remaining", check="""
                            b = Budget(100)
                            b.add("food", 30)
                            assert b.remaining() == 70, f"remaining() gave {b.remaining()}"
                         """),
                         dict(name="over budget", check="""
                            b = Budget(100)
                            b.add("food", 100)
                            assert b.over_budget() is False, "Exactly at the limit isn't over"
                            b.add("food", 1)
                            assert b.over_budget() is True
                         """)],
                  solution=BUDGET_2),
             dict(title="Spending by category",
                  task="""
                    Add:

                    - `by_category(self)`: a dictionary of category → total spent, for example `{"food": 50, "rent": 300}`;
                    - `biggest_category(self)`: the category with the most spending, or `None` if nothing has been spent.
                  """,
                  hints=["Same counting pattern as a word counter: `totals[category] = totals.get(category, 0) + amount`.",
                         "`max(totals, key=totals.get)` gives the key with the biggest value. Or loop and remember the best so far."],
                  tests=[dict(name="by_category", check="""
                            b = Budget(1000)
                            b.add("food", 20); b.add("rent", 300); b.add("food", 30)
                            assert b.by_category() == {"food": 50, "rent": 300}, f"by_category() gave {b.by_category()}"
                         """),
                         dict(name="biggest_category", check="""
                            b = Budget(1000)
                            assert b.biggest_category() is None, "Nothing spent yet: return None"
                            b.add("food", 20); b.add("fun", 15); b.add("fun", 10)
                            assert b.biggest_category() == "fun", f"biggest_category() gave {b.biggest_category()!r}"
                         """)],
                  solution=BUDGET_3),
             dict(title="The program",
                  task="""
                    Write `main()` and call it at the bottom:

                    1. Ask `Monthly budget: ` and make a `Budget`.
                    2. Keep asking `Expense as category,amount (or done): ` until the user types `done`. Split the line on the comma. If there aren't exactly two parts print `Please type it like food,12.5`; if the amount isn't a number print `The amount must be a number`. Either way, keep going.
                    3. At the end print `Spent:`, `Left:`, `Over budget!` (only if it is), and `Biggest category:`.

                    Bad input must never crash the program.
                  """,
                  hints=["`try: amount = float(parts[1])` / `except ValueError:` catches a non-number.",
                         "`continue` jumps back to the top of the loop after printing a message.",
                         "`float(input(...))` for the budget, so `500` and `500.5` both work."],
                  tests=[dict(name="normal use", stdin=["100", "food,30", "fun,20", "done"],
                              contains=["Spent: 50.0", "Left: 50.0", "Biggest category: food"]),
                         dict(name="survives bad input", stdin=["100", "food 30", "food,lots", "food,120", "done"],
                              contains=["Please type it like food,12.5", "The amount must be a number", "Over budget!"])],
                  solution=BUDGET_4),
         ],
         body="""
            ## Take it further

            - Add a `largest_expense()` method that returns the single biggest `(category, amount)`.
            - Let the user type `report` at any time to see spending by category so far.
            - Save the expenses to a CSV file when the program ends and load them when it starts.
         """),
    dict(id="04-sales-report", title="Sales report from a CSV file", order=4, level="exam", lectures=[2, 7, 10],
         topics=["files", "split", "dictionaries", "exceptions", "sorting with key"],
         summary="Read a shop's sales from a CSV file, total the revenue per product, find the best seller and write a report file.",
         setup=SALES_SETUP,
         starter="""
            # Sales report
            # A file sales.csv already exists. Each line after the header looks like:
            # 2025-01-02,apples,3,0.5   (date, product, quantity, price)

            def parse_line(line):
                # Return (date, product, quantity as int, price as float).
                pass
         """,
         stages=[
             dict(title="Read one line",
                  task="""
                    Finish `parse_line(line)`. It takes one line of the file, like `"2025-01-02,apples,3,0.5\\n"`, and returns a tuple `(date, product, quantity, price)` with the quantity as an `int` and the price as a `float`.

                    The line may end with a newline, so strip it first.
                  """,
                  hints=["`line.strip().split(\",\")` gives a list of four strings.",
                         "Unpack them: `date, product, quantity, price = ...`, then convert two of them."],
                  tests=[dict(call='parse_line("2025-01-02,apples,3,0.5\\n")', expect="('2025-01-02', 'apples', 3, 0.5)"),
                         dict(call='parse_line("2025-02-10,bread,12,2.25")', expect="('2025-02-10', 'bread', 12, 2.25)")],
                  solution=SALES_1),
             dict(title="Read the file",
                  task="""
                    Add `read_sales(filename)`: open the file, skip the header line, and return a list of tuples from `parse_line`, one per sale. Ignore blank lines.

                    Run it on `"sales.csv"` and print the result to see what you've got.
                  """,
                  hints=["`with open(filename) as f:` closes the file for you.",
                         "`f.readline()` once reads (and so skips) the header; then `for line in f:` reads the rest."],
                  tests=[dict(name="reads every sale", check="""
                            sales = read_sales("sales.csv")
                            assert len(sales) == 5, f"expected 5 sales, got {len(sales)}"
                            assert sales[0] == ("2025-01-02", "apples", 3, 0.5), f"first sale was {sales[0]!r}"
                         """),
                         dict(name="skips the header", check="""
                            assert all(s[1] != "product" for s in read_sales("sales.csv")), "The header line isn't a sale."
                         """)],
                  solution=SALES_2),
             dict(title="Revenue per product",
                  task="""
                    Add `revenue_by_product(sales)`: a dictionary of product → total revenue (quantity × price, added up over all its sales).

                    For the file here, apples made 3.5 (3 × 0.5 + 4 × 0.5).
                  """,
                  hints=["Loop with `for date, product, quantity, price in sales:`.",
                         "`totals[product] = totals.get(product, 0) + quantity * price`."],
                  tests=[dict(name="totals", check="""
                            t = revenue_by_product(read_sales("sales.csv"))
                            want = {"apples": 3.5, "bread": 6.6, "milk": 2.2}
                            assert set(t) == set(want), f"products were {sorted(t)}"
                            for k in want:
                                assert abs(t[k] - want[k]) < 1e-9, f"{k}: got {t[k]}, expected {want[k]}"
                         """),
                         dict(call="revenue_by_product([])", expect="{}")],
                  solution=SALES_3),
             dict(title="Best seller and report",
                  task="""
                    Finish the program:

                    - `write_report(totals, filename)` writes one line per product, **highest revenue first**, like `bread: 6.60` (two decimal places);
                    - the main program reads `sales.csv`, prints `Best seller: <product>`, writes `report.txt`, and prints `Report written to report.txt`. If the file is missing it prints `sales.csv is missing` instead of crashing.
                  """,
                  hints=["`sorted(totals, key=totals.get, reverse=True)` gives the products from biggest revenue down.",
                         "`f\"{value:.2f}\"` formats to two decimal places.",
                         "Wrap the reading in `try:` / `except FileNotFoundError:`."],
                  tests=[dict(name="report file", check="""
                            write_report({"apples": 3.5, "bread": 6.6, "milk": 2.2}, "out.txt")
                            lines = open("out.txt").read().splitlines()
                            assert lines == ["bread: 6.60", "apples: 3.50", "milk: 2.20"], f"report was {lines}"
                         """),
                         dict(name="main program", contains=["Best seller: bread", "Report written to report.txt"])],
                  solution=SALES_4),
         ],
         body="""
            ## Take it further

            - Revenue per **day** as well as per product.
            - Skip (and count) lines that can't be parsed, using `try`/`except ValueError`, instead of crashing.
            - Ask the user for the file name, and keep asking until they give one that exists.
         """),
]


def main():
    os.makedirs(ROOT, exist_ok=True)
    for p in PROJECTS:
        p = dict(p)
        pid = p.pop("id")
        body = textwrap.dedent(p.pop("body")).strip() + "\n"
        fm = {"title": p.pop("title"), "subject": "computational-thinking-python"}
        fm.update(p)
        for st in fm["stages"]:
            for t in st.get("tests", []):
                for k in ("check",):
                    if k in t:
                        t[k] = textwrap.dedent(t[k]).strip("\n") + "\n"
        text = yaml.dump(clean(fm), sort_keys=False, allow_unicode=True, width=1000)
        with open(os.path.join(ROOT, f"{pid}.md"), "w") as f:
            f.write("---\n" + text + "---\n\n" + body)
        print("wrote", pid)


if __name__ == "__main__":
    main()
