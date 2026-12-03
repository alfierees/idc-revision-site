from emit import write_all

EX = [
    # ------------------------------------------------------------ Lecture 7
    dict(
        id="l07-word-count",
        title="Word frequencies",
        kind="write", level="warm-up", lecture=7, order=1, topics=["dict", "frequency counter", "split"],
        starter="""
            def word_count(text):
                pass


            print(word_count("the cat and the hat"))
        """,
        solution="""
            def word_count(text):
                counts = {}
                for word in text.lower().split():
                    counts[word] = counts.get(word, 0) + 1
                return counts


            print(word_count("the cat and the hat"))
        """,
        tests=[
            dict(call='word_count("the cat and the hat")', expect="{'the': 2, 'cat': 1, 'and': 1, 'hat': 1}"),
            dict(call='word_count("Go go GO")', expect="{'go': 3}"),
            dict(call='word_count("")', expect="{}"),
        ],
        prompt="""
            Return a dictionary mapping each word in `text` to how many times it appears. Ignore case: `"Go"` and `"go"` are the same word (store it in lower case).
        """,
        hints=["`text.lower().split()` gives the words.", "`counts.get(word, 0)` returns 0 for a word you haven't seen yet."],
        explanation="""
            The frequency counter is *the* dictionary pattern (it's in 2025 Moed A Q2 and 2022 Moed A). `counts.get(word, 0) + 1` handles new and old words in one line; the long form is `if word in counts: counts[word] += 1 else: counts[word] = 1`.
        """,
    ),
    dict(
        id="l07-dict-predict",
        title="Keys are unique",
        kind="predict", level="warm-up", lecture=7, order=2, topics=["dict", "keys", "get"],
        code="""
            phone = {"David": "050", "Rina": "052"}
            phone["David"] = "054"
            phone["Tom"] = "053"
            print(len(phone), phone["David"])
            print(phone.get("Noa"), phone.get("Noa", "unknown"))
            print(list(phone.keys()))
            print("Rina" in phone, "052" in phone)
        """,
        output="""
            3 054
            None unknown
            ['David', 'Rina', 'Tom']
            True False
        """,
        prompt="""
            Predict the output. (The lecture's "David Cohen" trap is in here.)
        """,
        hints=["Assigning to an existing key **overwrites** it.", "`in` on a dictionary checks the **keys**, not the values."],
        explanation="""
            Keys are unique, so the second `"David"` assignment replaces the old number instead of adding an entry. `get` returns `None` (or your default) for a missing key instead of crashing. Dictionaries keep insertion order, and `in` looks at keys only.
        """,
    ),
    dict(
        id="l07-most-common",
        title="The most common item",
        kind="write", level="core", lecture=7, order=3, topics=["dict", "frequency counter", "max"], mock=True,
        starter="""
            def most_common(items):
                pass
        """,
        solution="""
            def most_common(items):
                counts = {}
                for x in items:
                    counts[x] = counts.get(x, 0) + 1
                best = None
                for x in items:
                    if best is None or counts[x] > counts[best]:
                        best = x
                return best
        """,
        tests=[
            dict(call='most_common(["a", "b", "a", "c", "a", "b"])', expect="'a'"),
            dict(call="most_common([3, 1, 3, 1, 2])", expect="3"),
            dict(call="most_common([7])", expect="7"),
            dict(name="ties go to whichever appears first", call='most_common(["x", "y", "y", "x"])', expect="'x'"),
        ],
        prompt="""
            Return the item that appears most often in the list. If there's a tie, return the one that appears **first** in the list.
        """,
        hints=["First count everything into a dictionary.", "Then walk the list (not the dictionary) and keep the item with the highest count, using `>` so earlier items win ties."],
        explanation="""
            Two passes: build the counts, then find the maximum. Walking the original list in order and replacing only on a strictly bigger count gives the tie-break for free. (`max(counts, key=counts.get)` also works, since dictionaries keep insertion order.)
        """,
    ),
    dict(
        id="l07-invert",
        title="Invert a dictionary",
        kind="write", level="core", lecture=7, order=4, topics=["dict", "items", "lists in dicts"],
        starter="""
            def invert(d):
                pass
        """,
        solution="""
            def invert(d):
                result = {}
                for key, value in d.items():
                    if value not in result:
                        result[value] = []
                    result[value].append(key)
                return result
        """,
        tests=[
            dict(call='invert({"Avi": "B", "Bat": "A", "Gil": "B"})', expect="{'B': ['Avi', 'Gil'], 'A': ['Bat']}"),
            dict(call="invert({})", expect="{}"),
            dict(call="invert({1: 'x'})", expect="{'x': [1]}"),
        ],
        prompt="""
            `d` maps students to grades. Return a new dictionary mapping each grade to the **list** of students with that grade, in the original order:

            ```python
            invert({"Avi": "B", "Bat": "A", "Gil": "B"})
            # {'B': ['Avi', 'Gil'], 'A': ['Bat']}
            ```
        """,
        hints=["Loop with `for key, value in d.items():`.", "The first time you see a grade, create an empty list for it."],
        explanation="""
            Several keys can share a value, so each grade maps to a list. "Create the list the first time, then append" is the standard way to group items. (`result.setdefault(value, []).append(key)` does both in one line.)
        """,
    ),
    dict(
        id="l07-sets-fill",
        title="Set operations",
        kind="fill", level="warm-up", lecture=7, order=5, topics=["sets", "&", "|", "-"],
        starter="""
            python = {"Avi", "Bat", "Gil", "Dana"}
            stats = {"Gil", "Dana", "Eli"}
            print(sorted(python ___ stats))   # in both courses
            print(sorted(python ___ stats))   # in at least one course
            print(sorted(python ___ stats))   # Python only
        """,
        solution="""
            python = {"Avi", "Bat", "Gil", "Dana"}
            stats = {"Gil", "Dana", "Eli"}
            print(sorted(python & stats))   # in both courses
            print(sorted(python | stats))   # in at least one course
            print(sorted(python - stats))   # Python only
        """,
        tests=[dict(stdout="['Dana', 'Gil']\n['Avi', 'Bat', 'Dana', 'Eli', 'Gil']\n['Avi', 'Bat']\n")],
        prompt="""
            Fill in the three set operators. (`sorted` is only there so the output order is predictable; sets have no order.)
        """,
        hints=["Intersection, union, difference: `&`, `|`, `-`."],
        explanation="""
            `&` is intersection (in both), `|` is union (in either), `-` is difference (in the first but not the second). The method forms are `.intersection()`, `.union()` and `.difference()`.
        """,
    ),
    dict(
        id="l07-average-by-student",
        title="Average grade per student",
        kind="write", level="exam", lecture=7, order=6, topics=["dict", "tuples", "accumulators"], mock=True,
        starter="""
            def averages(records):
                pass


            grades = [("Avi", 80), ("Bat", 92), ("Avi", 70), ("Bat", 100), ("Gil", 65)]
            print(averages(grades))
        """,
        solution="""
            def averages(records):
                totals = {}
                counts = {}
                for name, grade in records:
                    totals[name] = totals.get(name, 0) + grade
                    counts[name] = counts.get(name, 0) + 1
                return {name: totals[name] / counts[name] for name in totals}


            grades = [("Avi", 80), ("Bat", 92), ("Avi", 70), ("Bat", 100), ("Gil", 65)]
            print(averages(grades))
        """,
        tests=[
            dict(call='averages([("Avi", 80), ("Bat", 92), ("Avi", 70), ("Bat", 100), ("Gil", 65)])', expect="{'Avi': 75.0, 'Bat': 96.0, 'Gil': 65.0}"),
            dict(call="averages([])", expect="{}"),
            dict(call='averages([("Noa", 90)])', expect="{'Noa': 90.0}"),
        ],
        prompt="""
            `records` is a list of `(name, grade)` tuples; a student can appear several times. Return a dictionary mapping each name to their **average** grade (as a float), names in first-seen order.
        """,
        hints=["Keep two dictionaries, totals and counts, or one dictionary of `[total, count]` lists.", "Unpack each tuple in the loop header: `for name, grade in records:`."],
        explanation="""
            Accumulate a total and a count per name, then divide at the end. The final dictionary comprehension builds the answer in one line; a loop that fills a new dictionary is just as good in an exam.
        """,
    ),
    # ------------------------------------------------------------ Lecture 8
    dict(
        id="l08-find-all",
        title="Linear search for every match",
        kind="write", level="warm-up", lecture=8, order=1, topics=["linear search", "range", "lists"],
        starter="""
            def find_all(lst, target):
                pass
        """,
        solution="""
            def find_all(lst, target):
                positions = []
                for i in range(len(lst)):
                    if lst[i] == target:
                        positions.append(i)
                return positions
        """,
        tests=[
            dict(call="find_all([4, 2, 4, 9, 4], 4)", expect="[0, 2, 4]"),
            dict(call="find_all([1, 2, 3], 7)", expect="[]"),
            dict(call='find_all(list("banana"), "a")', expect="[1, 3, 5]"),
        ],
        prompt="""
            Return a list of **every index** where `target` appears in `lst` (an empty list if it never does). This is the lecture's "linear search for all occurrences" exercise.
        """,
        hints=["You need the index, so loop over `range(len(lst))` (or use `enumerate`)."],
        explanation="""
            A linear search that doesn't stop at the first match. It always looks at every item, so it takes time proportional to the length of the list.
        """,
    ),
    dict(
        id="l08-binary-search-fill",
        title="Binary search",
        kind="fill", level="core", lecture=8, order=2, topics=["binary search", "while"], mock=True,
        starter="""
            def binary_search(lst, target):
                low, high = 0, len(lst) - 1
                while low ___ high:
                    mid = (low + high) ___ 2
                    if lst[mid] == target:
                        return ___
                    elif lst[mid] < target:
                        low = ___
                    else:
                        high = ___
                return -1
        """,
        solution="""
            def binary_search(lst, target):
                low, high = 0, len(lst) - 1
                while low <= high:
                    mid = (low + high) // 2
                    if lst[mid] == target:
                        return mid
                    elif lst[mid] < target:
                        low = mid + 1
                    else:
                        high = mid - 1
                return -1
        """,
        tests=[
            dict(call="binary_search([1, 3, 5, 7, 9, 11], 7)", expect="3"),
            dict(call="binary_search([1, 3, 5, 7, 9, 11], 1)", expect="0"),
            dict(call="binary_search([1, 3, 5, 7, 9, 11], 11)", expect="5"),
            dict(call="binary_search([1, 3, 5, 7, 9, 11], 4)", expect="-1"),
            dict(call="binary_search([], 4)", expect="-1"),
            dict(call="binary_search([8], 8)", expect="0"),
        ],
        prompt="""
            Complete binary search on a **sorted** list: return the index of `target`, or `-1` if it isn't there. This is the Part C "complete the code" format: five blanks.
        """,
        hints=[
            "The loop runs while there's still a range to search, including a range of one item.",
            "`mid` must be a whole number.",
            "If `lst[mid]` is too small, the target can only be to the **right** of `mid`, so skip `mid` itself.",
        ],
        explanation="""
            `while low <= high` (with `<`, a one-item range would never be checked). `//` keeps `mid` an integer. After comparing, move past `mid` with `mid + 1` or `mid - 1`; using `mid` itself can loop forever. Binary search traces appear in two past papers.
        """,
    ),
    dict(
        id="l08-selection-sort-parsons",
        title="Selection sort",
        kind="parsons", level="core", lecture=8, order=3, topics=["selection sort", "nested loops", "swap"],
        solution="""
            def selection_sort(lst):
                for i in range(len(lst)):
                    smallest = i
                    for j in range(i + 1, len(lst)):
                        if lst[j] < lst[smallest]:
                            smallest = j
                    lst[i], lst[smallest] = lst[smallest], lst[i]
                return lst
        """,
        distractors=["            lst[i], lst[j] = lst[j], lst[i]"],
        tests=[
            dict(call="selection_sort([5, 2, 9, 1])", expect="[1, 2, 5, 9]"),
            dict(call="selection_sort([3, 3, 1])", expect="[1, 3, 3]"),
            dict(call="selection_sort([])", expect="[]"),
        ],
        prompt="""
            Order the lines to make selection sort: for each position `i`, find the smallest item in the rest of the list and swap it into position `i`. One line doesn't belong.
        """,
        hints=["The inner loop only **remembers** where the smallest item is; the swap happens once per outer pass, after the inner loop."],
        explanation="""
            Selection sort does one swap per pass of the outer loop, after the inner loop has found the position of the minimum. Swapping inside the inner loop (the distractor) turns it into a different, messier algorithm. 2023 Moed B asked you to trace exactly this.
        """,
    ),
    dict(
        id="l08-bubble-predict",
        title="Trace a bubble sort",
        kind="predict", level="exam", lecture=8, order=4, topics=["bubble sort", "tracing"], mock=True,
        code="""
            lst = [4, 1, 3, 2]
            for p in range(len(lst) - 1):
                swaps = 0
                for i in range(len(lst) - 1 - p):
                    if lst[i] > lst[i + 1]:
                        lst[i], lst[i + 1] = lst[i + 1], lst[i]
                        swaps += 1
                print(p, lst, swaps)
        """,
        output="""
            0 [1, 3, 2, 4] 3
            1 [1, 2, 3, 4] 1
            2 [1, 2, 3, 4] 0
        """,
        prompt="""
            Trace the bubble sort and predict the three lines it prints: the pass number, the list after the pass, and how many swaps that pass made. Use a trace table on paper, then check.
        """,
        hints=["After each pass, the largest remaining number has bubbled to the end.", "Each pass compares one fewer pair (`len(lst) - 1 - p`)."],
        explanation="""
            Pass 0 compares (4,1) swap, (4,3) swap, (4,2) swap: `[1, 3, 2, 4]` with 3 swaps. Pass 1 compares (1,3) no, (3,2) swap: 1 swap. Pass 2 compares (1,2) no swap. 2023 Moed A asked for exactly this kind of trace, including the swaps per pass.
        """,
    ),
    dict(
        id="l08-merge-sorted",
        title="Merge two sorted lists",
        kind="write", level="exam", lecture=8, order=5, topics=["two pointers", "while", "lists"],
        starter="""
            def merge(a, b):
                pass
        """,
        solution="""
            def merge(a, b):
                result = []
                i = j = 0
                while i < len(a) and j < len(b):
                    if a[i] <= b[j]:
                        result.append(a[i])
                        i += 1
                    else:
                        result.append(b[j])
                        j += 1
                result.extend(a[i:])
                result.extend(b[j:])
                return result
        """,
        tests=[
            dict(call="merge([1, 4, 9], [2, 3, 10, 11])", expect="[1, 2, 3, 4, 9, 10, 11]"),
            dict(call="merge([], [1, 2])", expect="[1, 2]"),
            dict(call="merge([5], [])", expect="[5]"),
            dict(call="merge([1, 1], [1])", expect="[1, 1, 1]"),
            dict(name="doesn't call sort or sorted", check="""
                import inspect
                src = inspect.getsource(merge)
                assert "sort" not in src, "Merge by walking both lists, without sort()/sorted()"
            """),
        ],
        prompt="""
            `a` and `b` are each sorted. Return one sorted list with all their items, **without** using `sort` or `sorted`: walk both lists at once, always taking the smaller front item.
        """,
        hints=["Keep an index into each list, `i` and `j`.", "When one list runs out, add whatever is left of the other."],
        explanation="""
            The two-pointer merge looks at each item once. The loop runs while both lists have items; afterwards at most one list has leftovers, and `extend` with a slice adds them. 2023 Moed A asked for an in-place version that merges from the back.
        """,
    ),
    # ------------------------------------------------------------ Lecture 9
    dict(
        id="l09-point-fill",
        title="A Point class",
        kind="fill", level="warm-up", lecture=9, order=1, topics=["class", "__init__", "self", "__repr__"],
        starter="""
            class Point:
                def __init__(___, x, y):
                    self.x = ___
                    self.y = y

                def __repr__(self):
                    return f"Point({self.x}, {___})"

                def distance_to_origin(self):
                    return (self.x ** 2 + self.y ** 2) ** 0.5


            p = ___(3, 4)
            print(p, p.___())
        """,
        solution="""
            class Point:
                def __init__(self, x, y):
                    self.x = x
                    self.y = y

                def __repr__(self):
                    return f"Point({self.x}, {self.y})"

                def distance_to_origin(self):
                    return (self.x ** 2 + self.y ** 2) ** 0.5


            p = Point(3, 4)
            print(p, p.distance_to_origin())
        """,
        tests=[
            dict(name="prints the point and its distance", stdout="Point(3, 4) 5.0\n"),
            dict(call="repr(Point(-1, 2))", expect="'Point(-1, 2)'"),
        ],
        prompt="""
            Fill the blanks to finish the class from the lecture's `Point` example. The program should print `Point(3, 4) 5.0`.
        """,
        hints=["Every method's first parameter is the object itself, called `self` by convention.", "Attributes are read with `self.`; methods are called with brackets."],
        explanation="""
            `__init__` receives the new object as `self` and stores the arguments as attributes. `__repr__` decides how the object prints. You create an object by calling the class like a function, and call a method with `object.method()`, where Python passes `self` for you.
        """,
    ),
    dict(
        id="l09-bank-account",
        title="BankAccount",
        kind="write", level="core", lecture=9, order=2, topics=["class", "methods", "attributes"], mock=True,
        starter="""
            class BankAccount:
                def __init__(self, owner, balance=0):
                    pass

                def deposit(self, amount):
                    pass

                def withdraw(self, amount):
                    pass
        """,
        solution="""
            class BankAccount:
                def __init__(self, owner, balance=0):
                    self.owner = owner
                    self.balance = balance

                def deposit(self, amount):
                    self.balance += amount

                def withdraw(self, amount):
                    if amount > self.balance:
                        return False
                    self.balance -= amount
                    return True
        """,
        tests=[
            dict(name="new account", check="""
                a = BankAccount("Noa")
                assert a.owner == "Noa", "owner should be stored in self.owner"
                assert a.balance == 0, "balance should start at 0 by default"
                b = BankAccount("Tal", 50)
                assert b.balance == 50, "BankAccount('Tal', 50) should start with balance 50"
            """),
            dict(name="deposit adds", check="""
                a = BankAccount("Noa", 10)
                a.deposit(25)
                assert a.balance == 35, f"after depositing 25 into 10 the balance should be 35, not {a.balance}"
            """),
            dict(name="withdraw within balance", check="""
                a = BankAccount("Noa", 100)
                ok = a.withdraw(30)
                assert ok is True, "withdraw should return True when it succeeds"
                assert a.balance == 70, f"balance should be 70, not {a.balance}"
            """),
            dict(name="withdraw too much", check="""
                a = BankAccount("Noa", 20)
                ok = a.withdraw(50)
                assert ok is False, "withdraw should return False when there isn't enough money"
                assert a.balance == 20, "a failed withdrawal must not change the balance"
            """),
            dict(name="accounts are separate", check="""
                a = BankAccount("A", 10)
                b = BankAccount("B", 10)
                a.deposit(5)
                assert b.balance == 10, "depositing into one account must not change another"
            """),
        ],
        prompt="""
            Complete the class:

            - `BankAccount(owner, balance=0)` stores `owner` and `balance` as attributes.
            - `deposit(amount)` adds to the balance.
            - `withdraw(amount)` takes money out and returns `True`, but if there isn't enough money it changes nothing and returns `False`.
        """,
        hints=["Store values on the object with `self.owner = owner`.", "Inside methods, always read and write `self.balance`, not a plain `balance`."],
        explanation="""
            Each object keeps its own attributes, which methods reach through `self`. Checking the balance before subtracting, and returning a boolean, lets the caller know whether the withdrawal happened.
        """,
    ),
    dict(
        id="l09-fix-self",
        title="The missing self",
        kind="fix", level="warm-up", lecture=9, order=3, topics=["class", "self"],
        starter="""
            class Counter:
                def __init__(self):
                    count = 0

                def increment(self):
                    self.count += 1

                def get(self):
                    return count


            c = Counter()
            c.increment()
            c.increment()
            print(c.get())
        """,
        solution="""
            class Counter:
                def __init__(self):
                    self.count = 0

                def increment(self):
                    self.count += 1

                def get(self):
                    return self.count


            c = Counter()
            c.increment()
            c.increment()
            print(c.get())
        """,
        tests=[
            dict(name="prints 2", stdout="2\n"),
            dict(name="a fresh counter is 0", check="assert Counter().get() == 0"),
        ],
        prompt="""
            This counter should print `2`. It crashes. There are **two** places to fix.
        """,
        hints=["`count = 0` inside `__init__` creates a local variable that disappears when the method ends.", "Attributes must always be written with `self.` in front."],
        explanation="""
            Without `self.`, `count` is a local variable of the method, not an attribute of the object. Both `__init__` and `get` need `self.count`.
        """,
    ),
    dict(
        id="l09-eq-predict",
        title="Equal or the same object?",
        kind="predict", level="core", lecture=9, order=4, topics=["class", "__eq__", "__repr__", "is"],
        code="""
            class Card:
                def __init__(self, rank, suit):
                    self.rank = rank
                    self.suit = suit

                def __repr__(self):
                    return f"{self.rank} of {self.suit}"

            a = Card(7, "hearts")
            b = Card(7, "hearts")
            print(a, a == b, a is a)

            class Card2(Card):
                def __eq__(self, other):
                    return self.rank == other.rank and self.suit == other.suit

            c = Card2(7, "hearts")
            d = Card2(7, "hearts")
            print(c == d, c is d)
        """,
        output="""
            7 of hearts False True
            True False
        """,
        prompt="""
            Predict the output. What does `==` compare when a class doesn't define `__eq__`?
        """,
        hints=["Without `__eq__`, `==` falls back to \"is it the very same object?\""],
        explanation="""
            `__repr__` controls printing. Without `__eq__`, `a == b` is only `True` if they're the same object, so two identical-looking cards are not equal. Defining `__eq__` (as in 2025 Moed A's `Employee` class) makes `==` compare the attributes; `is` still checks identity.
        """,
    ),
    dict(
        id="l09-library-book",
        title="A Book class (exam style)",
        kind="write", level="exam", lecture=9, order=5, topics=["class", "__init__", "__repr__", "__eq__", "methods"], mock=True,
        starter="""
            class Book:
                def __init__(self, title, author, pages):
                    pass

                def __repr__(self):
                    pass

                def __eq__(self, other):
                    pass

                def reading_time(self, pages_per_hour):
                    pass


            b1 = Book("Dune", "Herbert", 412)
            print(b1)
        """,
        solution="""
            class Book:
                def __init__(self, title, author, pages):
                    self.title = title
                    self.author = author
                    self.pages = pages
                    self.borrowed = False

                def __repr__(self):
                    return f"{self.title} by {self.author} ({self.pages} pages)"

                def __eq__(self, other):
                    return self.title == other.title and self.author == other.author

                def reading_time(self, pages_per_hour):
                    return self.pages / pages_per_hour


            b1 = Book("Dune", "Herbert", 412)
            print(b1)
        """,
        tests=[
            dict(name="__init__ stores the attributes", check="""
                b = Book("Dune", "Herbert", 412)
                assert (b.title, b.author, b.pages) == ("Dune", "Herbert", 412), "store title, author and pages as attributes"
                assert b.borrowed is False, "a new book should have borrowed = False"
            """),
            dict(call='repr(Book("Dune", "Herbert", 412))', expect="'Dune by Herbert (412 pages)'"),
            dict(call='Book("Dune", "Herbert", 412) == Book("Dune", "Herbert", 500)', expect="True"),
            dict(call='Book("Dune", "Herbert", 412) == Book("Emma", "Austen", 412)', expect="False"),
            dict(call='Book("Dune", "Herbert", 412).reading_time(40)', expect="10.3"),
        ],
        prompt="""
            Modelled on 2025 Moed A Q5 (the `Employee` class). Complete `Book`:

            - `__init__` stores `title`, `author`, `pages`, and sets `borrowed` to `False`.
            - `__repr__` returns exactly `Dune by Herbert (412 pages)`.
            - Two books are equal (`==`) when their title **and** author match (page counts can differ between editions).
            - `reading_time(pages_per_hour)` returns the hours needed to read the book.
        """,
        hints=["`__repr__` must **return** the string (an f-string is easiest), not print it.", "`__eq__(self, other)` compares `self.title` with `other.title`, and the authors."],
        explanation="""
            The class-completion question rewards precision: `__repr__` returns an exact string, `__eq__` returns a boolean built from attributes of `self` and `other`, and every attribute is set in `__init__` (including ones not passed in, like `borrowed`).
        """,
    ),
    # ----------------------------------------------------------- Lecture 10
    dict(
        id="l10-read-int",
        title="Keep asking until it's a number",
        kind="write", level="core", lecture=10, order=1, topics=["try/except", "ValueError", "input"], mock=True,
        starter="""
            # Ask for an age until the user types a whole number, then print it.

        """,
        solution="""
            while True:
                try:
                    age = int(input("Age: "))
                    break
                except ValueError:
                    print("That's not a whole number.")
            print("Age accepted:", age)
        """,
        tests=[
            dict(stdin=["21"], contains=["Age accepted: 21"]),
            dict(stdin=["twenty", "21.5", "21"], contains=["That's not a whole number.", "Age accepted: 21"]),
            dict(name="no error message for a good first answer", stdin=["30"], stdout="Age: Age accepted: 30\n"),
        ],
        prompt="""
            Ask for an age. If what's typed isn't a whole number, print `That's not a whole number.` and ask again. When it works, print `Age accepted: N`.

            ```text
            Age: twenty
            That's not a whole number.
            Age: 21
            Age accepted: 21
            ```
        """,
        hints=["`int(\"twenty\")` raises a `ValueError`. Catch it with `try` / `except ValueError:`.", "A `while True:` loop with `break` once the conversion succeeds is the neatest shape."],
        explanation="""
            Put only the risky line inside `try`. If `int(...)` succeeds, `break` leaves the loop; if it raises `ValueError`, the `except` prints the message and the loop asks again. Catching the specific `ValueError` (not every error) is good practice.
        """,
    ),
    dict(
        id="l10-try-predict",
        title="try, except, else, finally",
        kind="predict", level="core", lecture=10, order=2, topics=["exceptions", "finally"],
        code="""
            def divide(a, b):
                try:
                    result = a / b
                except ZeroDivisionError:
                    print("can't divide by zero")
                    return None
                else:
                    print("ok")
                    return result
                finally:
                    print("done", a, b)

            print(divide(6, 3))
            print(divide(1, 0))
        """,
        output="""
            ok
            done 6 3
            2.0
            can't divide by zero
            done 1 0
            None
        """,
        prompt="""
            Predict the output, paying attention to **when** `finally` runs relative to the `return`.
        """,
        hints=["`else` runs only when the `try` block raised nothing.", "`finally` always runs, even when the function is returning, before the value reaches the caller."],
        explanation="""
            With no error, `try` then `else` run; `finally` prints before the returned value reaches `print`, which is why `done 6 3` comes before `2.0`. With `b = 0`, the `except` branch runs, then `finally`, then the caller prints `None`.
        """,
    ),
    dict(
        id="l10-csv-total",
        title="Sum a column from a CSV file",
        kind="write", level="exam", lecture=10, order=3, topics=["files", "split", "csv"], mock=True,
        setup="""
            with open("/tmp/sales.csv", "w") as f:
                f.write("item,qty,price\\npen,3,2.5\\nbook,1,40\\nbag,2,15\\n")
            with open("/tmp/empty.csv", "w") as f:
                f.write("item,qty,price\\n")
        """,
        starter="""
            def total_revenue(path):
                pass
        """,
        solution="""
            def total_revenue(path):
                total = 0
                with open(path) as f:
                    f.readline()  # skip the header
                    for line in f:
                        parts = line.strip().split(",")
                        if len(parts) < 3:
                            continue
                        total += int(parts[1]) * float(parts[2])
                return total
        """,
        tests=[
            dict(call='total_revenue("/tmp/sales.csv")', expect="77.5"),
            dict(call='total_revenue("/tmp/empty.csv")', expect="0"),
        ],
        prompt="""
            A CSV file has a header line, then one sale per line: `item,qty,price`. Return the total revenue (sum of `qty * price` over all lines).

            ```text
            item,qty,price
            pen,3,2.5
            book,1,40
            bag,2,15
            ```

            For that file the answer is `77.5`. The tests create the files for you at `/tmp/sales.csv` and `/tmp/empty.csv`.
        """,
        hints=["Skip the header with one `f.readline()` before the loop.", "`line.strip().split(\",\")` turns a line into a list of strings; convert with `int` and `float`."],
        explanation="""
            Open with `with` so the file is closed for you, skip the header, then split each line on commas and convert the fields. `strip()` removes the newline at the end of each line. 2022 Moed B asked a very similar "sum a field from every line of a file" question.
        """,
    ),
    dict(
        id="l10-safe-average-fix",
        title="An average that never crashes",
        kind="fix", level="core", lecture=10, order=4, topics=["exceptions", "ZeroDivisionError", "ValueError"],
        starter="""
            def safe_average(values):
                total = 0
                for v in values:
                    total += float(v)
                return total / len(values)
        """,
        solution="""
            def safe_average(values):
                total = 0
                count = 0
                for v in values:
                    try:
                        total += float(v)
                        count += 1
                    except ValueError:
                        pass
                if count == 0:
                    return None
                return total / count
        """,
        tests=[
            dict(call='safe_average(["4", "6"])', expect="5.0"),
            dict(call='safe_average(["4", "oops", "8"])', expect="6.0"),
            dict(call="safe_average([])", expect="None"),
            dict(call='safe_average(["x", "y"])', expect="None"),
        ],
        prompt="""
            `safe_average` gets a list of strings typed by users. It should **skip** anything that isn't a number, average the rest, and return `None` if there's nothing to average. Right now it crashes on bad input and on an empty list. Fix it.
        """,
        hints=["Wrap the conversion in `try` / `except ValueError` and count only the values that converted.", "Divide by the number of **valid** values, and check that it isn't 0 first."],
        explanation="""
            Two separate problems: `float("oops")` raises `ValueError` (handled by skipping), and dividing by `len(values)` is wrong once some are skipped and crashes when it's 0. Counting the valid values fixes both.
        """,
    ),
    # ----------------------------------------------------------- Lecture 11
    dict(
        id="l11-math-predict",
        title="math and statistics",
        kind="predict", level="warm-up", lecture=11, order=1, topics=["math", "statistics", "import"],
        code="""
            import math
            from statistics import mean, median

            print(math.floor(-2.5), math.ceil(-2.5), math.sqrt(49))
            print(math.pi > 3.14, round(math.pi, 3))
            print(mean([1, 2, 3, 10]), median([1, 2, 3, 10]))
        """,
        output="""
            -3 -2 7.0
            True 3.142
            4 2.5
        """,
        prompt="""
            Predict the output.
        """,
        hints=["`floor` rounds down (towards minus infinity), `ceil` rounds up.", "With an even number of values, the median is the average of the middle two."],
        explanation="""
            `floor(-2.5)` is `-3` and `ceil(-2.5)` is `-2`. `math.sqrt` always returns a float. `mean([1, 2, 3, 10])` is `16 / 4 = 4` (an int here, because the data are ints and divide exactly), and the median of four values averages the middle two: `(2 + 3) / 2 = 2.5`.
        """,
    ),
    dict(
        id="l11-days-between",
        title="Days between two dates",
        kind="write", level="core", lecture=11, order=2, topics=["datetime", "modules"],
        starter="""
            from datetime import date


            def days_between(start, end):
                # start and end are strings like "2026-01-31"
                pass
        """,
        solution="""
            from datetime import date


            def days_between(start, end):
                y1, m1, d1 = [int(x) for x in start.split("-")]
                y2, m2, d2 = [int(x) for x in end.split("-")]
                return (date(y2, m2, d2) - date(y1, m1, d1)).days
        """,
        tests=[
            dict(call='days_between("2026-01-01", "2026-03-01")', expect="59"),
            dict(call='days_between("2024-02-01", "2024-03-01")', expect="29"),
            dict(call='days_between("2026-05-10", "2026-05-10")', expect="0"),
            dict(call='days_between("2026-12-31", "2026-12-01")', expect="-30"),
        ],
        prompt="""
            Return the number of days from `start` to `end` (negative if `end` is earlier). Dates are strings like `"2026-01-31"`. Use the `datetime` module so leap years are handled for you.
        """,
        hints=["Split the string on `-` and convert the parts to `int`.", "Subtracting two `date` objects gives a `timedelta`; its `.days` is what you want."],
        explanation="""
            Turn each string into a `date(year, month, day)`, subtract, and read `.days`. Letting the standard library do date arithmetic avoids every month-length and leap-year bug. (2023 Moed B's hotel-nights question did this by hand.)
        """,
    ),
    dict(
        id="l11-dice-simulation",
        title="Roll the dice",
        kind="write", level="core", lecture=11, order=3, topics=["random", "dict", "simulation"],
        starter="""
            import random


            def roll_two_dice(times):
                # return a dict: total (2..12) -> how many times it came up
                pass
        """,
        solution="""
            import random


            def roll_two_dice(times):
                counts = {}
                for _ in range(times):
                    total = random.randint(1, 6) + random.randint(1, 6)
                    counts[total] = counts.get(total, 0) + 1
                return counts
        """,
        tests=[
            dict(name="the counts add up to the number of rolls", check="""
                r = roll_two_dice(500)
                assert isinstance(r, dict), "return a dictionary"
                assert sum(r.values()) == 500, f"500 rolls should give counts adding to 500, got {sum(r.values())}"
            """),
            dict(name="every total is between 2 and 12", check="""
                r = roll_two_dice(2000)
                assert all(2 <= k <= 12 for k in r), f"impossible totals: {[k for k in r if not 2 <= k <= 12]}"
            """),
            dict(name="7 is the most common total over many rolls", check="""
                r = roll_two_dice(6000)
                assert max(r, key=r.get) == 7, "with two dice, 7 should come up most often: are you adding two separate rolls?"
                assert r.get(2, 0) > 0 and r.get(12, 0) > 0, "2 and 12 should both appear in 6000 rolls"
            """),
        ],
        prompt="""
            Simulate rolling **two** dice `times` times. Return a dictionary mapping each total (2 to 12) to how many times it came up. The lecture plotted exactly this; try plotting yours in the scratchpad afterwards.
        """,
        hints=["`random.randint(1, 6)` includes both 1 and 6.", "Roll each die separately and add: `randint(2, 12)` would make every total equally likely, which is wrong."],
        explanation="""
            Adding two separate rolls is what makes 7 the most likely total (six ways to make it) and 2 or 12 the least likely (one way each). `random.randint(2, 12)` would be a uniform distribution, a classic modelling mistake the tests catch.
        """,
    ),
]

if __name__ == "__main__":
    write_all(EX)
