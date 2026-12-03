"""Past-paper questions made runnable. Tests use each paper's own examples,
plus a few edge cases. `paper` is the past paper's slug; the ```pyexercise
block that embeds each one in its paper is added by embed_papers.py."""
from emit import write_all

PP = {
    1: ("pp-01-digit-count-sort-float-digits-binary-search-trace-practice-exam-undated", "Undated practice exam"),
    2: ("pp-02-scope-error-digit-sums-list-palindrome-substring-count-2022-moed-a", "2022 Moed A"),
    3: ("pp-03-code-reading-first-unique-character-csv-sum-2022-moed-b", "2022 Moed B"),
    4: ("pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam", "2023 practice exam"),
    5: ("pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a", "2023 Moed A"),
    6: ("pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b", "2023 Moed B"),
    7: ("pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a", "2025 Moed A"),
}


def P(n, where, **ex):
    slug, label = PP[n]
    ex.setdefault("level", "exam")
    ex.setdefault("mock", True)
    ex["paper"] = slug
    ex["source"] = f"{label}, {where}"
    ex["order"] = n * 10 + ex.get("order", 0)
    return ex


NO_SORT = """
    import inspect, re
    src = "".join(inspect.getsource(f) for f in [{fns}])
    assert not re.search(r"\\bsort(ed)?\\b", src), "The question forbids built-in sorting (sort / sorted)."
"""

EX = [
    # ------------------------------------------------------------- PP 01
    P(1, "Q1a (15 pts)", id="pp01-sort-by-digits", title="Sort by number of digits",
      kind="write", topics=["sorting", "len(str(n))", "in place"], order=1,
      starter="""
        def sort_by_dig_num(lst):
            pass


        print(sort_by_dig_num([1234567, 23456, 345, 34, 3, 4567, 456]))
      """,
      solution="""
        def sort_by_dig_num(lst):
            for index in range(1, len(lst)):
                current = lst[index]
                current_digits = len(str(current))
                position = index - 1
                while position >= 0 and len(str(lst[position])) > current_digits:
                    lst[position + 1] = lst[position]
                    position -= 1
                lst[position + 1] = current
            return lst


        print(sort_by_dig_num([1234567, 23456, 345, 34, 3, 4567, 456]))
      """,
      tests=[
          dict(name="the paper's example", check="""
            nums = [1234567, 23456, 345, 34, 3, 4567, 456]
            res = sort_by_dig_num(list(nums))
            assert isinstance(res, list), "return the list"
            assert sorted(res) == sorted(nums), f"the result must contain the same numbers, got {res}"
            lens = [len(str(x)) for x in res]
            assert lens == sorted(lens), f"not ordered by number of digits: {res}"
          """),
          dict(name="already ordered and single item", check="""
            assert sort_by_dig_num([5]) == [5]
            assert sort_by_dig_num([1, 22, 333]) == [1, 22, 333]
          """),
          dict(name="many ties", check="""
            nums = [10, 1, 99, 5, 1000, 7, 12]
            res = sort_by_dig_num(list(nums))
            lens = [len(str(x)) for x in res]
            assert sorted(res) == sorted(nums) and lens == sorted(lens), f"got {res}"
          """),
          dict(name="no built-in sorting", check=NO_SORT.replace("{fns}", "sort_by_dig_num")),
      ],
      prompt="""
        Write `sort_by_dig_num(lst)`, which receives a list of positive integers and returns the numbers in ascending order of **how many digits** they have. Numbers with the same number of digits may come in any order. **It is forbidden to use Python's sorting functions.**

        For `[1234567, 23456, 345, 34, 3, 4567, 456]` the result is `[3, 34, 345, 456, 4567, 23456, 1234567]` (or with `345` and `456` swapped).
      """,
      hints=["`len(str(n))` is the number of digits.", "Any simple sort works (insertion, selection, bubble) if you compare digit counts instead of the numbers."],
      explanation="""
        Insertion sort with `len(str(n))` as the comparison key: take each number and shift the numbers with **more** digits one place right until its spot is found. Using a strict `>` keeps equal-length numbers in their original order.
      """,
    ),
    P(1, "Q2a (15 pts)", id="pp01-left-right-digits", title="Digits either side of the point",
      kind="write", topics=["str", "split"], order=2, level="core",
      starter="""
        def left_right_digit_difference(n):
            pass
      """,
      solution="""
        def left_right_digit_difference(n):
            left_part, right_part = str(n).split(".")
            return len(left_part) - len(right_part)
      """,
      tests=[
          dict(call="left_right_digit_difference(6345.0781)", expect="0"),
          dict(call="left_right_digit_difference(100.3)", expect="2"),
          dict(call="left_right_digit_difference(12.4567)", expect="-2"),
          dict(call="left_right_digit_difference(0.25)", expect="-1"),
      ],
      prompt="""
        Write `left_right_digit_difference(n)`: `n` is a positive real number with a decimal point. Return the number of digits **left** of the point minus the number of digits **right** of it.

        `6345.0781` gives `0`, `100.3` gives `2`, `12.4567` gives `-2`.
      """,
      hints=["`str(n).split(\".\")` gives the two sides as strings."],
      explanation="""
        Turning the number into text makes counting digits easy: split at the point and subtract the two lengths.
      """,
    ),
    P(1, "Q3 (15 pts)", id="pp01-binary-search-trace", title="Binary search trace (as printed)",
      kind="predict", topics=["binary search", "tracing"], order=3,
      code="""
        def binary_search(a, val):
          low = 0
          high = len(a) - 1
          while low <= high:
            middle = (low + high) // 2
            if val == a[middle]:
              return middle # found
            elif val <= a[middle]:
              high = middle - 1
            else:
              low = middle + 1
            return -1 # not found

        myList = [1, 3, 5, 7, 8, 11, 20]
        print("Bin search returned:")
        print(binary_search(myList, 7))
        print(binary_search(myList, 8))
      """,
      output="""
        Bin search returned:
        3
        -1
      """,
      prompt="""
        The paper's Q3, with one extra line at the end. Predict the output. Look closely at where `return -1` is indented.
      """,
      hints=["`return -1` is **inside** the `while` loop.", "For 7, the very first middle element is a hit."],
      explanation="""
        The first middle is index 3, which holds 7, so the paper's call returns 3. But `return -1` sits inside the loop, so any search that misses on the first try returns -1 immediately, even for 8, which is in the list. Dedenting `return -1` to the level of `while` fixes it.
      """,
    ),
    # ------------------------------------------------------------- PP 02
    P(2, "Part One (a) (5 pts)", id="pp02-scope-predict", title="Code understanding: scope",
      kind="predict", topics=["scope", "NameError"], order=1, level="core",
      code="""
        def do_something(num):
            num = 1
            return num + num

        x = 4
        y = 5
        print(do_something(num))
      """,
      output="NameError: name 'num' is not defined",
      prompt="""
        Write what appears on screen. If the program crashes, write the error's last line.
      """,
      hints=["Where does the name `num` exist?"],
      explanation="""
        `num` is a parameter, so it exists only inside `do_something` while it runs. The call's argument is evaluated at the global level first, where there is no `num`, so Python raises `NameError` before the function starts.
      """,
    ),
    P(2, "Part Two (a) (12 pts)", id="pp02-odd-even-diff", title="odd_even_diff",
      kind="write", topics=["digits", "str", "abs"], order=2,
      starter="""
        def odd_even_diff(num):
            pass


        print(odd_even_diff(1234567890))
        print(odd_even_diff(222222111111))
      """,
      solution="""
        def odd_even_diff(num):
            odd_sum = 0
            even_sum = 0
            for char in str(num):
                if int(char) % 2 == 0:
                    even_sum += int(char)
                else:
                    odd_sum += int(char)
            return abs(odd_sum - even_sum)


        print(odd_even_diff(1234567890))
        print(odd_even_diff(222222111111))
      """,
      tests=[
          dict(call="odd_even_diff(1234567890)", expect="5"),
          dict(call="odd_even_diff(222222111111)", expect="6"),
          dict(call="odd_even_diff(7)", expect="7"),
          dict(call="odd_even_diff(0)", expect="0"),
      ],
      prompt="""
        Implement `odd_even_diff(num)`, which receives an integer and returns the **absolute** difference between the sum of its odd digits and the sum of its even digits.

        `odd_even_diff(1234567890)` is `5`; `odd_even_diff(222222111111)` is `6`.
      """,
      hints=["Loop over `str(num)` to visit each digit; `int(char)` turns it back into a number.", "`abs(...)` gives the absolute value."],
      explanation="""
        Visit each digit as a character, add it to the odd or even total by its remainder mod 2, and return the absolute difference.
      """,
    ),
    P(2, "Part Two (b) (8 pts)", id="pp02-list-palindrome", title="is_list_palindrom",
      kind="write", topics=["lists", "indexing", "palindrome"], order=3, level="core",
      starter="""
        def is_list_palindrom(lst):
            pass
      """,
      solution="""
        def is_list_palindrom(lst):
            for i in range(len(lst) // 2):
                if lst[i] != lst[len(lst) - 1 - i]:
                    return False
            return True
      """,
      tests=[
          dict(call="is_list_palindrom([6, 10, 6, 6, 7, 7, 6, 6, 7, 7])", expect="False"),
          dict(call="is_list_palindrom([0, 1, 2, 3, 3, 2, 1, 0])", expect="True"),
          dict(call='is_list_palindrom(["aaa", "cab", "ddd", "cab", "aaa"])', expect="True"),
          dict(call="is_list_palindrom([])", expect="True"),
          dict(call="is_list_palindrom([5])", expect="True"),
          dict(call="is_list_palindrom([1, 2])", expect="False"),
      ],
      prompt="""
        Implement `is_list_palindrom(lst)`: the list's elements all have the same type (but don't assume which). Return `True` if the list reads the same reversed, else `False`.
      """,
      hints=["Compare position `i` with its mirror `len(lst) - 1 - i`, for the first half only.", "Or: a palindrome equals its own reverse, `lst[::-1]`."],
      explanation="""
        Compare each element in the first half with its mirror and return `False` at the first mismatch; reaching the end means `True`. The one-liner `return lst == lst[::-1]` also earns full marks.
      """,
    ),
    P(2, "Part Two (c) (15 pts)", id="pp02-most-common-substring", title="Most common 3-letter substring",
      kind="write", topics=["dict", "frequency counter", "slicing"], order=4,
      starter="""
        def count_most_three_substring(s):
            pass


        print(count_most_three_substring("abcabcaaa"))
        print(count_most_three_substring("aaaaabbb"))
      """,
      solution="""
        def count_most_three_substring(s):
            counts = {}
            for i in range(len(s) - 2):
                sub = s[i:i + 3]
                counts[sub] = counts.get(sub, 0) + 1
            best = None
            for sub in counts:
                if best is None or counts[sub] > counts[best]:
                    best = sub
            return best


        print(count_most_three_substring("abcabcaaa"))
        print(count_most_three_substring("aaaaabbb"))
      """,
      tests=[
          dict(call='count_most_three_substring("abcabcaaa")', expect="'abc'"),
          dict(call='count_most_three_substring("aaaaabbb")', expect="'aaa'"),
          dict(name="overlapping occurrences count", call='count_most_three_substring("xyzaaaaaxyz")', expect="'aaa'"),
          dict(name="any of the tied substrings is fine", check="""
            r = count_most_three_substring("abcdef")
            assert r in ("abc", "bcd", "cde", "def"), f"{r!r} isn't a 3-letter substring of 'abcdef'"
          """),
      ],
      prompt="""
        Implement `count_most_three_substring(s)`: return the substring of length 3 that appears the most times in `s`. If several tie, return any of them. (In `"abcd"` there are two substrings of length 3: `abc` and `bcd`.)

        `"abcabcaaa"` gives `'abc'` and `"aaaaabbb"` gives `'aaa'` (it appears 3 times, overlapping).
      """,
      hints=["Every substring of length 3 starts at an index `i` from 0 to `len(s) - 3`: `s[i:i+3]`.", "Count them in a dictionary, then find the key with the biggest count."],
      explanation="""
        Slide a window of length 3 across the string and count each window in a dictionary, then pick the key with the highest count. Careful: `s.count("aaa")` does **not** count overlapping matches, so the counting-dictionary approach is the safe one.
      """,
    ),
    # ------------------------------------------------------------- PP 03
    P(3, "Part 1 (b) (5 pts)", id="pp03-modulo-index-predict", title="Code understanding: lst[i % 2]",
      kind="predict", topics=["for", "%", "indexing"], order=1, level="core",
      code="""
        lst = [1,2,3,4,5,6,7,8,9,10]
        for i in lst:
            print(lst[i%2],end=",")
      """,
      output="2,1,2,1,2,1,2,1,2,1,",
      prompt="""
        What does the code print? (Write it exactly, including commas.)
      """,
      hints=["`for i in lst` gives the **values** 1 to 10, not indices.", "`i % 2` is only ever 0 or 1."],
      explanation="""
        Odd values give `i % 2 == 1`, so `lst[1]`, which is 2; even values give `lst[0]`, which is 1. `end=","` keeps everything on one line with a comma after each item.
      """,
    ),
    P(3, "Part 1 (c) (5 pts)", id="pp03-slice-copy-predict", title="Code understanding: does the list change?",
      kind="predict", topics=["slicing", "copies", "scope"], order=2, level="core",
      code="""
        def function(L2):
            L3 = L2[:]
            L3[1] = 100
            return L3

        L3 = [1,2,3,4]
        L4 = function(L3)
        print(L3)
        print(L4)
      """,
      output="""
        [1, 2, 3, 4]
        [1, 100, 3, 4]
      """,
      prompt="""
        The paper asked for `print(L3)`; this version also prints `L4`. Predict both lines.
      """,
      hints=["A slice like `L2[:]` builds a **new** list."],
      explanation="""
        `L2[:]` copies the list, so changing the copy inside the function leaves the caller's `L3` alone. The function returns the changed copy, which becomes `L4`. Without the slice (`L3 = L2`) both names would share one list and the original would change.
      """,
    ),
    P(3, "Part 2 (a) (12 pts)", id="pp03-first-unique-char", title="first_unique_char",
      kind="write", topics=["strings", "slicing", "in"], order=3,
      starter="""
        def first_unique_char(s):
            pass


        print(first_unique_char("ABCDCABE"))
        print(first_unique_char("ADAEBBCBCDDE"))
      """,
      solution="""
        def first_unique_char(s):
            for i in range(len(s)):
                if s[i] not in s[:i] + s[i + 1:]:
                    return s[i]
            return None


        print(first_unique_char("ABCDCABE"))
        print(first_unique_char("ADAEBBCBCDDE"))
      """,
      tests=[
          dict(call='first_unique_char("ABCDCABE")', expect="'D'"),
          dict(call='first_unique_char("ADAEBBCBCDDE")', expect="None"),
          dict(call='first_unique_char("x")', expect="'x'"),
          dict(call='first_unique_char("")', expect="None"),
          dict(call='first_unique_char("aabbc")', expect="'c'"),
      ],
      prompt="""
        Implement `first_unique_char(s)`: return the **first** character of `s` that appears only once in it, or `None` if there isn't one.

        `"ABCDCABE"` gives `'D'`; `"ADAEBBCBCDDE"` gives `None`.
      """,
      hints=["`s[:i] + s[i+1:]` is the string with position `i` removed.", "Return `None` only after checking every character."],
      explanation="""
        For each position, check whether the character occurs anywhere else (the string with that position cut out). The first one that doesn't is the answer; if the loop ends, return `None`. A frequency dictionary is the faster alternative.
      """,
    ),
    P(3, "Part 2 (b) (8 pts)", id="pp03-sum-of-lasts", title="sum_of_lasts (CSV file)",
      kind="write", topics=["files", "split", "negative index"], order=4, level="core",
      setup="""
        with open("/tmp/lasts.csv", "w") as f:
            f.write("1,2,3,4\\n2,3,4\\n5,5,5,5,5\\n1,1,1,1,1")
        with open("/tmp/one.csv", "w") as f:
            f.write("7,8,9\\n")
      """,
      starter="""
        def sum_of_lasts(path):
            pass
      """,
      solution="""
        def sum_of_lasts(path):
            total = 0
            with open(path) as f:
                for line in f:
                    cells = line.strip().split(",")
                    total += int(cells[-1])
            return total
      """,
      tests=[
          dict(call='sum_of_lasts("/tmp/lasts.csv")', expect="14"),
          dict(call='sum_of_lasts("/tmp/one.csv")', expect="9"),
      ],
      prompt="""
        Implement `sum_of_lasts(path)`: the file at `path` holds only numbers separated by commas. Return the sum of the **last** number on each line.

        ```text
        1,2,3,4
        2,3,4
        5,5,5,5,5
        1,1,1,1,1
        ```

        For this file the answer is `4 + 4 + 5 + 1 = 14`. The tests create it at `/tmp/lasts.csv`.
      """,
      hints=["`line.split(\",\")[-1]` is the last cell; `int` ignores the newline at its end."],
      explanation="""
        File to lines, line to cells, last cell to `int`, add up. `with open(...)` closes the file for you.
      """,
    ),
    # ------------------------------------------------------------- PP 04
    P(4, "Q1 a, b, d (17 pts)", id="pp04-concert-seats", title="Concert seat matrix",
      kind="write", topics=["nested lists", "matrix", "average"], order=1,
      starter="""
        def is_available(seats, row, col):
            pass


        def book_seat(seats, row, col, name, age):
            pass


        def average_age(seats):
            pass


        # A small 3 x 3 hall to try your functions on (the exam's is 100 x 100)
        seats = [[[], ["Michelle Obama", 59], []],
                 [[], [], []],
                 [["Tom Hanks", 67], [], []]]
        print(is_available(seats, 0, 1), is_available(seats, 1, 1))
      """,
      solution="""
        def is_available(seats, row, col):
            return seats[row][col] == []


        def book_seat(seats, row, col, name, age):
            seats[row][col] = [name, age]


        def average_age(seats):
            total = 0
            count = 0
            for row in seats:
                for seat in row:
                    if seat != []:
                        total += seat[1]
                        count += 1
            if count == 0:
                return 0
            return total / count


        # A small 3 x 3 hall to try your functions on (the exam's is 100 x 100)
        seats = [[[], ["Michelle Obama", 59], []],
                 [[], [], []],
                 [["Tom Hanks", 67], [], []]]
        print(is_available(seats, 0, 1), is_available(seats, 1, 1))
      """,
      setup="""
        def make_hall():
            hall = [[[] for c in range(4)] for r in range(4)]
            hall[0][1] = ["Michelle Obama", 59]
            hall[3][2] = ["Daniel Craig", 54]
            return hall
      """,
      tests=[
          dict(name="a. taken and free seats", check="""
            h = make_hall()
            assert is_available(h, 0, 1) is False, "seat (0, 1) is taken, should be False"
            assert is_available(h, 2, 2) is True, "seat (2, 2) is free, should be True"
          """),
          dict(name="b. booking stores [name, age]", check="""
            h = make_hall()
            book_seat(h, 1, 3, "Zendaya", 28)
            assert h[1][3] == ["Zendaya", 28], f"seats[1][3] should be ['Zendaya', 28], got {h[1][3]}"
            assert is_available(h, 1, 3) is False
          """),
          dict(name="d. average age of buyers", check="""
            h = make_hall()
            assert average_age(h) == (59 + 54) / 2, f"expected 56.5, got {average_age(h)}"
            book_seat(h, 2, 0, "Kid", 10)
            assert abs(average_age(h) - 41.0) < 1e-9, f"expected 41.0, got {average_age(h)}"
          """),
      ],
      prompt="""
        `seats` is a matrix (list of lists). Each seat `seats[i][j]` is either `[name, age]` or, if it's free, an **empty list** `[]`. The paper doesn't name the functions; use these names so the tests can call them:

        - **a.** `is_available(seats, row, col)` returns `True` if the seat is free, else `False`.
        - **b.** `book_seat(seats, row, col, name, age)` puts the buyer's details in that seat.
        - **d.** `average_age(seats)` returns the average age of the buyers (empty seats don't count).

        (Part c, the 5-attempt purchase loop, is a good next step to write in the scratchpad.)
      """,
      hints=["A free seat compares equal to `[]`.", "For the average, loop over every row, then every seat in the row, and skip the empty ones."],
      explanation="""
        A seat is free exactly when it equals `[]`. Booking replaces the empty list with `[name, age]` (the function changes the caller's matrix, so it needs no return). The average needs two nested loops over rows and seats, with a sum and a count of only the taken seats.
      """,
    ),
    P(4, "Q2a (10 pts)", id="pp04-reverse-in-place", title="Reverse a list in place",
      kind="write", topics=["lists", "swap", "in place"], order=2,
      starter="""
        def reverse_in_place(lst):
            pass


        letters = ['c', 'x', 'e', 'b', 'a']
        reverse_in_place(letters)
        print(letters)
      """,
      solution="""
        def reverse_in_place(lst):
            for i in range(len(lst) // 2):
                j = len(lst) - 1 - i
                lst[i], lst[j] = lst[j], lst[i]


        letters = ['c', 'x', 'e', 'b', 'a']
        reverse_in_place(letters)
        print(letters)
      """,
      tests=[
          dict(name="the paper's example", check="""
            l = ['c', 'x', 'e', 'b', 'a']
            reverse_in_place(l)
            assert l == ['a', 'b', 'e', 'x', 'c'], f"got {l}"
          """),
          dict(name="even length and empty", check="""
            l = [1, 2, 3, 4]
            reverse_in_place(l)
            assert l == [4, 3, 2, 1], f"got {l}"
            e = []
            reverse_in_place(e)
            assert e == []
          """),
          dict(name="it's the same list object", check="""
            l = [1, 2, 3]
            same = l
            reverse_in_place(l)
            assert same is l and l == [3, 2, 1], "reverse the list itself; don't build a new one"
          """),
          dict(name="no slicing, reverse() or reversed()", check="""
            import inspect, re
            src = inspect.getsource(reverse_in_place)
            assert "reverse" not in src.replace("reverse_in_place", ""), "reverse / reversed are forbidden"
            assert not re.search(r"\\[[^\\]]*:[^\\]]*\\]", src), "slicing is forbidden"
          """),
      ],
      prompt="""
        Write `reverse_in_place(lst)`, which reverses the list's order **in place**. It is forbidden to create another list, use slicing, or use `reverse` / `reversed`.

        `['c', 'x', 'e', 'b', 'a']` becomes `['a', 'b', 'e', 'x', 'c']`.
      """,
      hints=["Swap the first and last items, then the second and second-to-last, and so on.", "Stop at the middle (`len(lst) // 2`), or you'll swap everything back."],
      explanation="""
        Swap mirrored pairs for the first half of the list. Python's parallel assignment `lst[i], lst[j] = lst[j], lst[i]` swaps without a temporary variable. Going past the middle would undo the swaps.
      """,
    ),
    P(4, "Q2b (10 pts)", id="pp04-triples", title="Sliding window of three strings",
      kind="write", topics=["lists", "range", "neighbours"], order=3, level="core",
      starter="""
        def triples(lst):
            pass
      """,
      solution="""
        def triples(lst):
            result = []
            for i in range(len(lst) - 2):
                result.append(lst[i] + lst[i + 1] + lst[i + 2])
            return result
      """,
      tests=[
          dict(call="triples(['a', 'b', 'c', 'd', 'e'])", expect="['abc', 'bcd', 'cde']"),
          dict(call="triples(['x', 'y', 'z'])", expect="['xyz']"),
          dict(call="triples(['ab', 'c', 'de', 'f'])", expect="['abcde', 'cdef']"),
      ],
      prompt="""
        Write `triples(lst)`: given a list of at least three strings, return a **new** list where each item joins three neighbouring strings.

        `['a', 'b', 'c', 'd', 'e']` gives `['abc', 'bcd', 'cde']`.
      """,
      hints=["The last window starts at index `len(lst) - 3`, so loop over `range(len(lst) - 2)`."],
      explanation="""
        A window starting at `i` uses `i`, `i + 1` and `i + 2`, so the loop must stop two before the end to avoid an `IndexError`. Neighbour questions like this (and 2025's run-length encoding) are all about getting the range right.
      """,
    ),
    P(4, "Q3 (15 pts)", id="pp04-mystery-function", title="Mystery function trace",
      kind="predict", topics=["binary search", "tracing"], order=4,
      code="""
        def mystery_function(input_list, value):
            lo = 0
            hi = len(input_list)
            while lo < hi:
                mid = (lo + hi) // 2
                if input_list[mid] < value:
                    lo = mid + 1
                elif input_list[mid] > value:
                    hi = mid
                elif mid > 0 and input_list[mid - 1] == value:
                    hi = mid
                else:
                    return mid
            return -1

        print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 2))
        print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 5))
        print(mystery_function([1, 2, 2, 2, 3, 4, 5, 5, 20], 6))
      """,
      output="""
        1
        6
        -1
      """,
      prompt="""
        The paper's mystery function, with two extra calls. Predict all three lines, then say in one sentence what the function does.
      """,
      hints=["When `input_list[mid] == value` but the item before it is also `value`, the search keeps going **left**."],
      explanation="""
        It's a binary search that returns the index of the **first** occurrence of `value` (or -1): on a match it only stops if the previous item is different. For 2 that's index 1, for 5 it's index 6, and 6 isn't in the list.
      """,
    ),
    P(4, "Q4 (15 pts)", id="pp04-star-triangle", title="Star triangle trace",
      kind="predict", topics=["nested loops", "range", "print end"], order=5, level="core",
      code="""
        for i in range(1, 5):
            for j in range(i, 4):
                print(' ', end='')
            for k in range(2*i-1):
                print('*', end='')
            print('')
      """,
      output="""
           *
          ***
         *****
        *******
      """,
      prompt="""
        Predict the console output. Count the spaces at the start of each line carefully.
      """,
      hints=["Row `i` prints `4 - i` spaces, then `2*i - 1` stars."],
      explanation="""
        `range(i, 4)` runs `4 - i` times, so the spaces shrink 3, 2, 1, 0, while the stars grow 1, 3, 5, 7. `print('')` ends each row.
      """,
    ),
    P(4, "Q5 (10 pts)", id="pp04-phil-dunphy-fill", title="Phil Dunphy's valuation program",
      kind="fill", topics=["functions", "input", "lists"], order=6,
      starter="""
        def average(similar_listings):
            return sum(similar_listings) / ___


        def evaluate(bedrooms, bathrooms, average_price):
            if bedrooms > 3 or bathrooms > 2:
                return ___
            elif bedrooms == 1 and bathrooms < 2:
                return average_price - 500000
            else:
                return average_price


        print("This is Phil Dunphy's real estate evaluation program")
        bedrooms = int(input("Please enter the number of bedrooms in the house:"))
        bathrooms = int(input("Please enter the number of bathrooms:"))
        similar_listings = []
        print("Please enter the prices of 10 similar listings in the area:")
        for i in range(10):
            ___
        price = ___
        print("The estimated price of this listing is:", ___)
      """,
      solution="""
        def average(similar_listings):
            return sum(similar_listings) / len(similar_listings)


        def evaluate(bedrooms, bathrooms, average_price):
            if bedrooms > 3 or bathrooms > 2:
                return average_price + 1000000
            elif bedrooms == 1 and bathrooms < 2:
                return average_price - 500000
            else:
                return average_price


        print("This is Phil Dunphy's real estate evaluation program")
        bedrooms = int(input("Please enter the number of bedrooms in the house:"))
        bathrooms = int(input("Please enter the number of bathrooms:"))
        similar_listings = []
        print("Please enter the prices of 10 similar listings in the area:")
        for i in range(10):
            similar_listings.append(int(input()))
        price = evaluate(bedrooms, bathrooms, average(similar_listings))
        print("The estimated price of this listing is:", price)
      """,
      tests=[
          dict(name="luxury: 4 bedrooms", stdin=["4", "1"] + ["300000"] * 10, contains=["The estimated price of this listing is: 1300000.0"]),
          dict(name="small: 1 bedroom, 1 bathroom", stdin=["1", "1"] + ["600000", "800000"] * 5, contains=["The estimated price of this listing is: 200000.0"]),
          dict(name="ordinary house", stdin=["2", "2"] + [str(100000 * k) for k in range(1, 11)], contains=["The estimated price of this listing is: 550000.0"]),
      ],
      prompt="""
        A house with **more than 3 bedrooms or more than 2 bathrooms** is luxury and sells for **one million more** than the area average. One bedroom and fewer than 2 bathrooms sells for half a million **less**. Otherwise it sells for the average. Fill the five blanks (the program reads 10 similar prices).
      """,
      hints=["(1) divide by how many listings there are.", "(3) each loop pass reads one price and adds it to the list.", "(4) call `evaluate` with the average you get from the other function."],
      explanation="""
        (1) `len(similar_listings)`, (2) `average_price + 1000000`, (3) `similar_listings.append(int(input()))`, (4) `evaluate(bedrooms, bathrooms, average(similar_listings))`, (5) `price`. Part C questions reward reading the surrounding code: the blanks use names that already exist.
      """,
    ),
    # ------------------------------------------------------------- PP 05
    P(5, "Q1 a + b (20 pts)", id="pp05-acronyms", title="Acronyms",
      kind="write", topics=["strings", "split", "lists"], order=1, level="core",
      starter="""
        def acronym(string):
            pass


        def acronyms_list(lst):
            pass
      """,
      solution="""
        def acronym(string):
            res = ""
            for w in string.split():
                res += w[0].upper()
            return res


        def acronyms_list(lst):
            res = []
            for s in lst:
                res.append(acronym(s))
            return res
      """,
      tests=[
          dict(call='acronym("Natural language processing")', expect="'NLP'"),
          dict(call='acronym("Taylor Swift")', expect="'TS'"),
          dict(call='acronym("business administration")', expect="'BA'"),
          dict(call='acronyms_list(["Natural language processing", "Taylor Swift", "Business administration"])', expect="['NLP', 'TS', 'BA']"),
          dict(call="acronyms_list([])", expect="[]"),
      ],
      prompt="""
        **a.** `acronym(string)` returns the initials of the words, in capitals: `"Natural language processing"` gives `"NLP"`.

        **b.** `acronyms_list(lst)` returns a **new** list with the acronym of each string, in the same order. Reuse part a.
      """,
      hints=["`string.split()` gives the words; `w[0].upper()` is a capital initial.", "Part b is a loop that calls part a."],
      explanation="""
        Part b calling part a is exactly what the exam rewards: write the helper once, then reuse it. The list version builds a new list, leaving the original untouched.
      """,
    ),
    P(5, "Q2 a, b, c (17 pts)", id="pp05-share-valuation", title="Share valuation",
      kind="write", topics=["functions", "percentages", "compound growth"], order=2, level="core",
      starter="""
        def company_value(sharePrice, sharesNum):
            pass


        def isDiscount(sharePrice, val, dis):
            pass


        def valuation(val, years, growth):
            pass
      """,
      solution="""
        def company_value(sharePrice, sharesNum):
            return sharePrice * sharesNum


        def isDiscount(sharePrice, val, dis):
            return sharePrice <= val - val * dis / 100


        def valuation(val, years, growth):
            return val * (1 + growth / 100) ** years
      """,
      tests=[
          dict(call="company_value(100, 20000)", expect="2000000"),
          dict(call="isDiscount(60, 100, 30)", expect="True"),
          dict(call="isDiscount(60, 100, 50)", expect="False"),
          dict(name="exactly the discount counts", call="isDiscount(70, 100, 30)", expect="True"),
          dict(call="valuation(100, 2, 50)", expect="225.0"),
          dict(call="valuation(80, 1, 10)", expect="88.0"),
      ],
      prompt="""
        - **a.** `company_value(sharePrice, sharesNum)` returns price times number of shares (100 and 20,000 give 2,000,000).
        - **b.** `isDiscount(sharePrice, val, dis)` returns `True` if the market price is at least `dis` percent below the estimated value `val`. `isDiscount(60, 100, 30)` is `True` (a 40% discount); `isDiscount(60, 100, 50)` is `False`.
        - **c.** `valuation(val, years, growth)` returns the value after `years` years of `growth` percent growth per year (compound): `valuation(100, 2, 50)` is `225`.
      """,
      hints=["\"At least dis percent below\" means `sharePrice <= val * (1 - dis / 100)`.", "Compound growth multiplies by `(1 + growth / 100)` once per year: use `**`."],
      explanation="""
        These are one-liners once the maths is right. The common slips: using `<` instead of `<=` for "or more", and simple growth (`val * (1 + growth * years / 100)` = 200) instead of compound (225).
      """,
    ),
    P(5, "Q3 (15 pts)", id="pp05-bubble-trace", title="Trace a descending bubble sort",
      kind="predict", topics=["bubble sort", "tracing"], order=3,
      code="""
        def mystery_function_2(lst):
            for i in range(len(lst) - 1, 0, -1):
                for j in range(i):
                    if lst[j] < lst[j + 1]:
                        temp = lst[j]
                        lst[j] = lst[j + 1]
                        lst[j + 1] = temp
                print(lst)
            return lst

        mystery_function_2([72, 39, 12, 18, 85, 10, 2, 18])
      """,
      output="""
        [72, 39, 18, 85, 12, 10, 18, 2]
        [72, 39, 85, 18, 12, 18, 10, 2]
        [72, 85, 39, 18, 18, 12, 10, 2]
        [85, 72, 39, 18, 18, 12, 10, 2]
        [85, 72, 39, 18, 18, 12, 10, 2]
        [85, 72, 39, 18, 18, 12, 10, 2]
        [85, 72, 39, 18, 18, 12, 10, 2]
      """,
      prompt="""
        Predict the seven lines this prints (one per pass of the outer loop). Note the comparison is `<`: which way does it sort?
      """,
      hints=["Swapping when the left item is **smaller** pushes small items to the right: it sorts in descending order.", "Each pass settles the smallest remaining item at position `i`."],
      explanation="""
        A descending bubble sort: each pass carries the smallest unsettled value to position `i`. The list is fully sorted after four passes, but this version has no early exit, so it prints the same list three more times. Step through it to see each swap.
      """,
    ),
    P(5, "Q4 (15 pts)", id="pp05-merge-trace", title="Trace an in-place merge from the back",
      kind="predict", topics=["merge", "three pointers", "tracing"], order=4,
      code="""
        def mystery(lst1, m, lst2, n):
            i = m - 1
            j = n - 1
            k = m + n - 1
            while j >= 0:
                if i >= 0 and lst1[i] > lst2[j]:
                    lst1[k] = lst1[i]
                    i -= 1
                else:
                    lst1[k] = lst2[j]
                    j -= 1
                k -= 1


        nums1 = sorted([3, 1, 6, 22, 14])
        nums2 = sorted([16, 8, 3])
        print(nums1)
        print(nums2)
        padding = [0] * len(nums2)
        nums1.extend(padding)
        mystery(nums1, len(nums1) - len(padding), nums2, len(nums2))
        print(nums1)
      """,
      output="""
        [1, 3, 6, 14, 22]
        [3, 8, 16]
        [1, 3, 3, 6, 8, 14, 16, 22]
      """,
      prompt="""
        Predict the three lines.
      """,
      hints=["Both lists are sorted first. Then the larger of the two last items is written into the last free slot, again and again."],
      explanation="""
        Three pointers walk backwards: `i` (last real item of `lst1`), `j` (last of `lst2`) and `k` (last free slot). Writing the larger value at `k` each time merges the lists without overwriting anything still needed. The result is the sorted union, with both 3s kept.
      """,
    ),
    P(5, "Q5 (10 pts)", id="pp05-airline-fill", title="Airline discounts (code completion)",
      kind="fill", topics=["functions", "nested lists", "input"], order=5,
      starter="""
        def membership_type():
            ans = input('Are you a club member? If so, type "Yes", otherwise, type "No": ')
            if ___:
                tier = input('Please enter your membership tier: "Silver", "Gold" or "Platinum": ')
                if tier == "Silver" or tier == "Gold" or tier == "Platinum":
                    return tier
                else:
                    print("There is no such tier.")
            return 0


        def get_discount(membership_tiers, tier):
            for i in range(len(membership_tiers)):
                if ___ == tier:
                    return ___
            return 0.1


        membership_tiers = [["Silver", 0.2], ["Gold", 0.5], ["Platinum", 0.7]]
        quantity = 2         # the paper: 40 tickets
        original_price = 1300
        customers = 3        # the paper: 50 customers
        for i in range(customers):
            print("Welcome to the Python Airlines winter sale!")
            tier = membership_type()
            if quantity:
                discount = ___
                price = original_price * (___)
                print("The price of your ticket is: ", price)
                quantity -= 1
            else:
                print("Sold out!")
      """,
      solution="""
        def membership_type():
            ans = input('Are you a club member? If so, type "Yes", otherwise, type "No": ')
            if ans == "Yes":
                tier = input('Please enter your membership tier: "Silver", "Gold" or "Platinum": ')
                if tier == "Silver" or tier == "Gold" or tier == "Platinum":
                    return tier
                else:
                    print("There is no such tier.")
            return 0


        def get_discount(membership_tiers, tier):
            for i in range(len(membership_tiers)):
                if membership_tiers[i][0] == tier:
                    return membership_tiers[i][1]
            return 0.1


        membership_tiers = [["Silver", 0.2], ["Gold", 0.5], ["Platinum", 0.7]]
        quantity = 2         # the paper: 40 tickets
        original_price = 1300
        customers = 3        # the paper: 50 customers
        for i in range(customers):
            print("Welcome to the Python Airlines winter sale!")
            tier = membership_type()
            if quantity:
                discount = get_discount(membership_tiers, tier)
                price = original_price * (1 - discount)
                print("The price of your ticket is: ", price)
                quantity -= 1
            else:
                print("Sold out!")
      """,
      tests=[
          dict(name="Gold member, non-member, then sold out", stdin=["Yes", "Gold", "No", "No"], contains=["The price of your ticket is:  650.0", "The price of your ticket is:  1170.0", "Sold out!"]),
          dict(name="Platinum and an unknown tier", stdin=["Yes", "Platinum", "Yes", "Diamond", "No"], contains=["The price of your ticket is:  390.0", "There is no such tier.", "The price of your ticket is:  1170.0"]),
          dict(call='get_discount([["Silver", 0.2], ["Gold", 0.5]], "Silver")', expect="0.2"),
      ],
      prompt="""
        Flights cost 1300 at a 10% discount; club members get Silver 20%, Gold 50%, Platinum 70%. Fill the five blanks. (The loop is shortened to 3 customers and 2 tickets so you can test it by hand; the logic is the paper's.)
      """,
      hints=["`membership_tiers[i]` is a pair like `[\"Gold\", 0.5]`: index 0 is the name, index 1 the discount.", "A 50% discount means paying `1 - 0.5` of the price."],
      explanation="""
        (1) `ans == "Yes"`, (2) `membership_tiers[i][0]`, (3) `membership_tiers[i][1]`, (4) `get_discount(membership_tiers, tier)`, (5) `1 - discount`. Non-members get `tier = 0`, which matches no tier, so the loop falls through to the default 0.1.
      """,
    ),
    # ------------------------------------------------------------- PP 06
    P(6, "Q1a (10 pts)", id="pp06-second-smallest", title="Second smallest in one pass",
      kind="write", topics=["running minimum", "one pass", "no sorting"], order=1,
      starter="""
        def second_smallest(lst):
            pass


        print(second_smallest([8, 3, 5, 1, 4, 7]))
        print(second_smallest([3, 5, 2, 2]))
      """,
      solution="""
        def second_smallest(lst):
            if lst[0] <= lst[1]:
                smallest, second = lst[0], lst[1]
            else:
                smallest, second = lst[1], lst[0]
            for i in range(2, len(lst)):
                if lst[i] < smallest:
                    second = smallest
                    smallest = lst[i]
                elif lst[i] < second:
                    second = lst[i]
            return second


        print(second_smallest([8, 3, 5, 1, 4, 7]))
        print(second_smallest([3, 5, 2, 2]))
      """,
      tests=[
          dict(call="second_smallest([8, 3, 5, 1, 4, 7])", expect="3"),
          dict(call="second_smallest([3, 5, 2, 2])", expect="2"),
          dict(call="second_smallest([1, 2, 3])", expect="2"),
          dict(call="second_smallest([3, 2, 1])", expect="2"),
          dict(call="second_smallest([-1.5, 4.0, -7.25, 0.0])", expect="-1.5"),
          dict(name="the list is not changed", check="""
            l = [8, 3, 5, 1, 4, 7]
            second_smallest(l)
            assert l == [8, 3, 5, 1, 4, 7], "don't modify the list"
          """),
          dict(name="no sorting", check=NO_SORT.replace("{fns}", "second_smallest")),
      ],
      prompt="""
        Return the second smallest number in a list of more than 2 real numbers. **Don't sort**, and don't change the list. Full marks need **one pass**.

        `[8, 3, 5, 1, 4, 7]` gives `3`. `[3, 5, 2, 2]` gives `2` (the two 2s count separately).
      """,
      hints=["Track two variables, `smallest` and `second`, starting from the first two items in the right order.", "A new item smaller than `smallest` pushes the old `smallest` down to `second`."],
      explanation="""
        Keep the two smallest values seen so far. A new minimum demotes the old one to second place; a value between them replaces the second. One pass, no changes to the list.
      """,
    ),
    P(6, "Q2 a + b (20 pts)", id="pp06-hotel-nights", title="Four Summers hotel",
      kind="write", topics=["split", "validation", "if/elif"], order=2,
      starter="""
        def number_of_nights(check_in, check_out):
            pass


        def total_price(nights, room_rate):
            pass
      """,
      solution="""
        def number_of_nights(check_in, check_out):
            parts_in = check_in.split("/")
            parts_out = check_out.split("/")
            if len(parts_in) != 2 or len(parts_out) != 2:
                return -1
            try:
                day1, month1 = int(parts_in[0]), int(parts_in[1])
                day2, month2 = int(parts_out[0]), int(parts_out[1])
            except ValueError:
                return -1
            if not (1 <= day1 <= 30 and 1 <= day2 <= 30 and 1 <= month1 <= 12 and 1 <= month2 <= 12):
                return -1
            nights = (month2 - month1) * 30 + (day2 - day1)
            if nights <= 0:
                return -1
            return nights


        def total_price(nights, room_rate):
            price = nights * room_rate
            if nights > 7:
                return price * 0.8
            return price
      """,
      tests=[
          dict(call='number_of_nights("07/05", "12/05")', expect="5"),
          dict(call='number_of_nights("27/09", "3/11")', expect="36"),
          dict(call='number_of_nights("30/01", "26/01")', expect="-1"),
          dict(call='number_of_nights("32/12", "12/-15")', expect="-1"),
          dict(name="same day isn't a stay", call='number_of_nights("10/04", "10/04")', expect="-1"),
          dict(name="bad format", call='number_of_nights("10-04", "12/04")', expect="-1"),
          dict(call="total_price(5, 700)", expect="3500"),
          dict(call="total_price(10, 500)", expect="4000.0"),
          dict(name="exactly 7 nights: no discount", call="total_price(7, 100)", expect="700"),
      ],
      prompt="""
        Dates are `day/month` strings; assume 30 days in every month and the same year.

        - **a.** `number_of_nights(check_in, check_out)` returns the nights between the dates, or `-1` if anything is invalid: a bad format, a day outside 1 to 30, a month outside 1 to 12, or a check-out that isn't after the check-in. `"07/05"` to `"12/05"` is 5; `"27/09"` to `"3/11"` is 36.
        - **b.** `total_price(nights, room_rate)` returns the price, with 20% off when the stay is **more than 7** nights.
      """,
      hints=["With 30-day months, a date is `month * 30 + day` days into the year, so nights = difference of those.", "Validate before computing; `int()` on something like `\"-15\"` works, so check the ranges."],
      explanation="""
        Converting each date to a day count (`month * 30 + day`) turns the cross-month case into one subtraction: 27/09 to 3/11 is `(11 - 9) * 30 + (3 - 27) = 36`. Validation returns -1 early. "More than 7" means `> 7`, so exactly 7 nights pays full price.
      """,
    ),
    P(6, "Q3 (15 pts)", id="pp06-nested-loops-trace", title="Trace nested loops and prints",
      kind="predict", topics=["nested loops", "int()", "string repetition"], order=3, level="core",
      code="""
        lst1 = [2, 1, 4]
        lst2 = [1, 0.5]
        res = []
        for i in lst1:
            for j in lst2:
                res.append(int(i*j))
        print(res)
        for k in res:
            if k % 2 == 0:
                print('$' * k, end='')
            else:
                print('*' * k, end='')
            print()
      """,
      output="""
        [2, 1, 1, 0, 4, 2]
        $$
        *
        *

        $$$$
        $$
      """,
      prompt="""
        Predict the output, including any empty lines.
      """,
      hints=["`int()` truncates: `int(0.5)` is 0.", "`'$' * 0` is the empty string, but `print()` still ends the line."],
      explanation="""
        Six products, truncated to ints: `[2, 1, 1, 0, 4, 2]`. Then each `k` prints `k` dollars (even) or stars (odd). For `k = 0`, nothing is printed except the newline, which is the blank line.
      """,
    ),
    P(6, "Q4 (15 pts)", id="pp06-selection-sort-trace", title="Trace a selection sort",
      kind="predict", topics=["selection sort", "tracing"], order=4,
      code="""
        def unknown_func(lst):
            for i in range(len(lst) - 1):
                minIndex = i
                for j in range(i + 1, len(lst)):
                    if lst[j] < lst[minIndex]:
                        minIndex = j
                if minIndex != i:
                    temp = lst[i]
                    lst[i] = lst[minIndex]
                    lst[minIndex] = temp
                print(i, minIndex, lst)

        lst = [78, 4, 16, 7, 1, 55]
        unknown_func(lst)
      """,
      output="""
        0 4 [1, 4, 16, 7, 78, 55]
        1 1 [1, 4, 16, 7, 78, 55]
        2 3 [1, 4, 7, 16, 78, 55]
        3 3 [1, 4, 7, 16, 78, 55]
        4 5 [1, 4, 7, 16, 55, 78]
      """,
      prompt="""
        The paper's selection sort, with a `print` added at the end of each outer pass showing `i`, `minIndex` and the list. Predict the five lines: this is your trace table.
      """,
      hints=["Each pass finds the position of the smallest item from `i` onwards, then swaps it into position `i` (only if it isn't already there)."],
      explanation="""
        Pass 0 finds 1 at index 4 and swaps it to the front. Pass 1: 4 is already in place. Pass 2: 7 at index 3 swaps with 16. Pass 3: 16 is in place. Pass 4: 55 at index 5 swaps with 78. That's the trace table the paper asks for.
      """,
    ),
    P(6, "Q5 (10 pts)", id="pp06-law-school-fill", title="Law school application (code completion)",
      kind="fill", topics=["nested lists", "weighted average", "sentinel loop"], order=5,
      starter="""
        def calc_gpa(grades):
            total_credits = 0
            for i in range(len(grades)):
                total_credits += grades[i][1]
            gpa = 0
            for i in range(len(grades)):
                gpa += grades[i][0] * grades[i][1] / ___
            return gpa


        def add_grades(grades):
            print("Please enter the grades and the number of credits of your other courses. Type -1 when you are done.")
            while True:
                grade = int(input("Grade: "))
                if grade == ___:
                    break
                credits = int(input("Credits: "))
                grades.append([grade, ___])


        print("Hello, Elle Woods. This program will evaluate your Harvard Law School application.")
        grades = [[94, 4], [80, 2], [100, 6], [92, 4], [89, 2]]
        add_grades(grades)
        lsat = int(input("Please enter your Law School Admission Test score: "))
        recommendations = int(input("How many letters of recommendation do you have? "))
        gpa = ___

        if gpa >= 90 and lsat >= 170 and recommendations >= 2:
            print("Congratulations, you have just been accepted to the Harvard Law School!")
        ___:
            print("Please improve your grades and try again next year.")
      """,
      solution="""
        def calc_gpa(grades):
            total_credits = 0
            for i in range(len(grades)):
                total_credits += grades[i][1]
            gpa = 0
            for i in range(len(grades)):
                gpa += grades[i][0] * grades[i][1] / total_credits
            return gpa


        def add_grades(grades):
            print("Please enter the grades and the number of credits of your other courses. Type -1 when you are done.")
            while True:
                grade = int(input("Grade: "))
                if grade == -1:
                    break
                credits = int(input("Credits: "))
                grades.append([grade, credits])


        print("Hello, Elle Woods. This program will evaluate your Harvard Law School application.")
        grades = [[94, 4], [80, 2], [100, 6], [92, 4], [89, 2]]
        add_grades(grades)
        lsat = int(input("Please enter your Law School Admission Test score: "))
        recommendations = int(input("How many letters of recommendation do you have? "))
        gpa = calc_gpa(grades)

        if gpa >= 90 and lsat >= 170 and recommendations >= 2:
            print("Congratulations, you have just been accepted to the Harvard Law School!")
        else:
            print("Please improve your grades and try again next year.")
      """,
      tests=[
          dict(name="accepted", stdin=["-1", "172", "3"], contains=["Congratulations"]),
          dict(name="extra low grades pull the GPA under 90", stdin=["60", "10", "-1", "175", "3"], contains=["Please improve your grades"]),
          dict(name="LSAT too low", stdin=["-1", "160", "3"], contains=["Please improve your grades"]),
          dict(call="calc_gpa([[90, 2], [60, 1]])", expect="80.0"),
      ],
      prompt="""
        `grades[i][0]` is a course grade and `grades[i][1]` its credits. Fill the five blanks so the GPA is the credit-weighted average, extra grades are read until `-1`, and the final decision prints correctly.
      """,
      hints=["A weighted average divides each `grade * credits` by the **total** credits.", "The last blank completes the `if` with what happens otherwise."],
      explanation="""
        (1) `total_credits`, (2) `-1`, (3) `credits`, (4) `calc_gpa(grades)`, (5) `else`. The sentinel `-1` is checked before reading credits, so it's never stored.
      """,
    ),
    # ------------------------------------------------------------- PP 07
    P(7, "Q1 a, b, c (30 pts)", id="pp07-message-stats", title="Message statistics",
      kind="write", topics=["split", "dict", "max/min key=len", "main program"], order=1,
      starter="""
        def count_long_words(message, min_length):
            pass


        def process_messages(messages):
            pass


        messages = ["Hi there!", "Welcome to Python class", "OK"]
        # c. write the main program here
      """,
      solution="""
        def count_long_words(message, min_length):
            count = 0
            for word in message.split():
                if len(word) >= min_length:
                    count += 1
            return count


        def process_messages(messages):
            return {
                "total_messages": len(messages),
                "longest_message": max(messages, key=len),
                "shortest_message": min(messages, key=len),
            }


        messages = ["Hi there!", "Welcome to Python class", "OK"]
        print("Messages Analysis:")
        print(process_messages(messages))
        print("Long Word Count in Each Message:")
        for m in messages:
            print(f"'{m}': {count_long_words(m, 6)}")
      """,
      tests=[
          dict(call='count_long_words("Welcome to Python class", 6)', expect="2"),
          dict(call='count_long_words("a bb ccc", 2)', expect="2"),
          dict(call='count_long_words("", 1)', expect="0"),
          dict(call='process_messages(["Hi there!", "Welcome to Python class", "OK"])', expect="{'total_messages': 3, 'longest_message': 'Welcome to Python class', 'shortest_message': 'OK'}"),
          dict(call='process_messages(["abc"])', expect="{'total_messages': 1, 'longest_message': 'abc', 'shortest_message': 'abc'}"),
          dict(name="c. the main program's output", stdout="""
            Messages Analysis:
            {'total_messages': 3, 'longest_message': 'Welcome to Python class', 'shortest_message': 'OK'}
            Long Word Count in Each Message:
            'Hi there!': 1
            'Welcome to Python class': 2
            'OK': 0
          """),
      ],
      prompt="""
        - **a.** `count_long_words(message, min_length)` returns how many words (split on spaces) have length **at least** `min_length`.
        - **b.** `process_messages(messages)` returns a dictionary with keys `total_messages`, `longest_message` and `shortest_message`.
        - **c.** The main program prints this for the given `messages` (word length 6):

        ```text
        Messages Analysis:
        {'total_messages': 3, 'longest_message': 'Welcome to Python class', 'shortest_message': 'OK'}
        Long Word Count in Each Message:
        'Hi there!': 1
        'Welcome to Python class': 2
        'OK': 0
        ```
      """,
      hints=["`max(messages, key=len)` finds the longest string.", "In part c, the quotes around each message are part of the text you print: `f\"'{m}': ...\"`."],
      explanation="""
        Part a is a counting loop over `split()`. Part b builds a dictionary literal; `max`/`min` with `key=len` compare by length. Part c reuses both functions and must match the format exactly, quotes included. Note `"there!"` has 6 characters, so `'Hi there!'` has one long word.
      """,
    ),
    P(7, "Q2 a + b (15 pts)", id="pp07-underground-functions", title="London Underground: stations and fares",
      kind="write", topics=["dict from input", "abs", "if/elif"], order=2,
      starter="""
        def create_underground_stations(n):
            pass


        def calculate_trip_cost(station_zones, origin, destination):
            pass
      """,
      solution="""
        def create_underground_stations(n):
            stations = {}
            for i in range(n):
                name = input("Enter the station's name: ")
                zone = int(input("Enter the station's fare zone: "))
                stations[name] = zone
            return stations


        def calculate_trip_cost(station_zones, origin, destination):
            diff = abs(station_zones[origin] - station_zones[destination])
            if diff == 0:
                return 2.50
            elif diff == 1:
                return 3.00
            elif diff == 2:
                return 3.80
            else:
                return 5.00
      """,
      setup="""
        ZONES = {'Oxford Circus': 1, 'Wembley Park': 4, 'Westminster': 1, 'Camden Town': 2, 'Brixton': 2, 'Ealing': 3}
      """,
      tests=[
          dict(name="a. builds the dictionary from input", stdin=["Oxford Circus", "1", "Wembley Park", "4", "Westminster", "1", "Camden Town", "2"], check="""
            d = create_underground_stations(4)
            assert d == {'Oxford Circus': 1, 'Wembley Park': 4, 'Westminster': 1, 'Camden Town': 2}, f"got {d}"
          """),
          dict(name="a. zones are stored as ints", stdin=["Bank", "1"], check="""
            d = create_underground_stations(1)
            assert d == {"Bank": 1}, f"expected {{'Bank': 1}}, got {d!r}"
          """),
          dict(call="calculate_trip_cost(ZONES, 'Oxford Circus', 'Wembley Park')", expect="5.0"),
          dict(call="calculate_trip_cost(ZONES, 'Oxford Circus', 'Westminster')", expect="2.5"),
          dict(call="calculate_trip_cost(ZONES, 'Camden Town', 'Westminster')", expect="3.0"),
          dict(call="calculate_trip_cost(ZONES, 'Ealing', 'Westminster')", expect="3.8"),
          dict(name="direction doesn't matter", call="calculate_trip_cost(ZONES, 'Westminster', 'Ealing')", expect="3.8"),
      ],
      prompt="""
        - **a.** `create_underground_stations(n)` asks for `n` stations (name, then fare zone 1 to 6) and returns a dictionary `{name: zone}`.
        - **b.** `calculate_trip_cost(station_zones, origin, destination)` returns the fare as a float from the zone difference: same zone 2.50, one zone 3.00, two zones 3.80, three or more 5.00.

        Prompts used in the paper: `Enter the station's name: ` and `Enter the station's fare zone: `.
      """,
      hints=["Convert the zone with `int(...)` before storing it.", "`abs(zone1 - zone2)` makes the direction irrelevant."],
      explanation="""
        Part a is the "dictionary from input" pattern: loop `n` times, read a key and a value, store. Part b is an `if/elif/else` ladder on `abs(...)`; the final `else` covers "3 or more" without another comparison.
      """,
    ),
    P(7, "Q2c (15 pts)", id="pp07-trip-program", title="London Underground: the trip program",
      kind="write", topics=["main program", "accumulators", "frequency dict"], order=3,
      starter="""
        def create_underground_stations(n):
            stations = {}
            for i in range(n):
                name = input("Enter the station's name: ")
                zone = int(input("Enter the station's fare zone: "))
                stations[name] = zone
            return stations


        def calculate_trip_cost(station_zones, origin, destination):
            diff = abs(station_zones[origin] - station_zones[destination])
            if diff == 0:
                return 2.50
            elif diff == 1:
                return 3.00
            elif diff == 2:
                return 3.80
            else:
                return 5.00


        # Write the main program below (parts 1-6 of the question).
      """,
      solution="""
        def create_underground_stations(n):
            stations = {}
            for i in range(n):
                name = input("Enter the station's name: ")
                zone = int(input("Enter the station's fare zone: "))
                stations[name] = zone
            return stations


        def calculate_trip_cost(station_zones, origin, destination):
            diff = abs(station_zones[origin] - station_zones[destination])
            if diff == 0:
                return 2.50
            elif diff == 1:
                return 3.00
            elif diff == 2:
                return 3.80
            else:
                return 5.00


        n = int(input("Enter the number of stations: "))
        station_zones = create_underground_stations(n)
        m = int(input("Enter the number of trips: "))
        total = 0
        per_fare = {}
        for _ in range(m):
            origin = input("Enter the origin station: ")
            destination = input("Enter the destination station: ")
            fare = calculate_trip_cost(station_zones, origin, destination)
            print(f"Origin: {origin}, Destination: {destination}, Fare: £{fare:g}")
            total += fare
            per_fare[fare] = per_fare.get(fare, 0) + 1
        print(f"Total cost: £{total:g}")
        if m > 0:
            print(f"Average cost: £{total / m:g}")
        print("Trips per fare:")
        for fare, count in per_fare.items():
            print(f"£{fare:g}: {count} trip(s)")
      """,
      tests=[
          dict(name="the paper's example", stdin=["4", "Oxford Circus", "1", "Wembley Park", "4", "Westminster", "1", "Camden Town", "2", "3",
                                                  "Oxford Circus", "Wembley Park", "Oxford Circus", "Westminster", "Camden Town", "Westminster"],
               contains=["Fare: £5", "Fare: £2.5", "Fare: £3", "Total cost: £10.5", "Average cost: £3.5", "1 trip(s)"]),
          dict(name="repeated fares are counted together", stdin=["2", "A", "1", "B", "1", "2", "A", "B", "B", "A"],
               contains=["Total cost: £5", "Average cost: £2.5", "2 trip(s)"]),
      ],
      prompt="""
        The two functions are given. Write the program that:

        1. asks for `n` and builds the station dictionary with `create_underground_stations`;
        2. asks for the number of trips `m`;
        3. for each trip, asks for origin and destination and prints the fare;
        4. prints the total fare and 5. the average fare;
        6. counts how many trips had each fare (use a dictionary) and prints the counts.

        ```text
        Origin: Oxford Circus, Destination: Wembley Park, Fare: £5
        ...
        Total cost: £10.5
        Average cost: £3.5
        Trips per fare:
        £5: 1 trip(s)
        £2.5: 1 trip(s)
        £3: 1 trip(s)
        ```
      """,
      hints=["Two accumulators (total and a fare-count dictionary) updated inside the trips loop.", "`f\"{5.0:g}\"` prints `5` and `f\"{2.5:g}\"` prints `2.5`, matching the paper's output."],
      explanation="""
        This is the 15-point "main program" question: reuse the functions, keep a running total and a frequency dictionary inside one loop, and print the summary after the loop. The `:g` format drops a pointless `.0`.
      """,
    ),
    P(7, "Q3 (15 pts)", id="pp07-mystery-sequence", title="mystery_sequence(7)",
      kind="predict", topics=["Fibonacci", "tracing", "print end"], order=4, level="core",
      code="""
        def mystery_sequence(n):
            a = 1
            b = 1
            print(a, end=" ")
            print(b, end=" ")
            for i in range(n-2):
                c = a + b
                print(c, end=" ")
                a = b
                b = c
        mystery_sequence(7)
      """,
      output="1 1 2 3 5 8 13",
      prompt="""
        Predict the printed output (the trailing space doesn't matter here).
      """,
      hints=["Each new number is the sum of the previous two; the loop runs `n - 2` times."],
      explanation="""
        The first 7 Fibonacci numbers. The loop runs 5 times (`range(5)`), printing 2, 3, 5, 8, 13 after the two 1s.
      """,
    ),
    P(7, "Q4 (15 pts)", id="pp07-process-string", title="Tracing process_string",
      kind="predict", topics=["run-length encoding", "neighbours", "tracing"], order=5,
      code="""
        def process_string(text):
            result = ""
            count = 1
            for i in range(len(text)-1):
                if text[i] == text[i+1]:
                    count += 1
                else:
                    result += text[i] + str(count)
                    count = 1
            result += text[-1] + str(count)
            return result
        print(process_string("aabbbcc"))
        print(process_string("abcd"))
        print(process_string("zzzz"))
      """,
      output="""
        a2b3c2
        a1b1c1d1
        z4
      """,
      prompt="""
        The paper's call plus two more. Predict all three lines, then describe the function in one sentence.
      """,
      hints=["The run is only written out when the next character is **different**.", "The last run is written after the loop."],
      explanation="""
        Run-length encoding: each run of equal characters becomes the character followed by the run length. The loop compares neighbours and flushes a run when they differ; the final run has no different neighbour, so it is flushed after the loop.
      """,
    ),
    P(7, "Q5 (10 pts)", id="pp07-employee-fill", title="The Employee class (code completion)",
      kind="fill", topics=["class", "__repr__", "__eq__", "f-strings"], order=6,
      starter="""
        class Employee:
            def __init__(self, name, position, base_salary):
                self.name = name
                ___
                self.base_salary = base_salary

            def __repr__(self):
                return ___

            def __eq__(self, other):
                if not isinstance(other, Employee):
                    return False
                return self.name == other.name and self.position == other.position and \\
                    self.base_salary == other.base_salary

            def calculate_bonus(self):
                return ___


        employee1 = ___
        employee2 = Employee("John Doe", "Developer", 75000)

        print(f"Employee 1: {employee1}")
        print(f"Employee 2: {employee2}")
        print(f"Bonus for employee 1: ${employee1.calculate_bonus():.2f}")
        ___
      """,
      solution="""
        class Employee:
            def __init__(self, name, position, base_salary):
                self.name = name
                self.position = position
                self.base_salary = base_salary

            def __repr__(self):
                return f"Employee(name='{self.name}', position='{self.position}', base_salary={self.base_salary})"

            def __eq__(self, other):
                if not isinstance(other, Employee):
                    return False
                return self.name == other.name and self.position == other.position and \\
                    self.base_salary == other.base_salary

            def calculate_bonus(self):
                return self.base_salary * 0.1


        employee1 = Employee("Jane Smith", "Senior Developer", 85000)
        employee2 = Employee("John Doe", "Developer", 75000)

        print(f"Employee 1: {employee1}")
        print(f"Employee 2: {employee2}")
        print(f"Bonus for employee 1: ${employee1.calculate_bonus():.2f}")
        print("Are the employees equal?", employee1 == employee2)
      """,
      tests=[
          dict(name="the paper's expected output", stdout="""
            Employee 1: Employee(name='Jane Smith', position='Senior Developer', base_salary=85000)
            Employee 2: Employee(name='John Doe', position='Developer', base_salary=75000)
            Bonus for employee 1: $8500.00
            Are the employees equal? False
          """),
          dict(name="== compares attributes", call='Employee("A", "B", 1) == Employee("A", "B", 1)', expect="True"),
      ],
      prompt="""
        Fill the blanks: (1) store the position, (2) return the representation in exactly this format: `Employee(name='John Doe', position='Developer', base_salary=75000)`, (3) the bonus is 10% of the base salary, (4) create Jane Smith, Senior Developer, 85000, (5) print whether the two employees are equal.

        (The paper's `__eq__` has a typo, `self.base_salary = other.base_salary` with a single `=`, which is a syntax error. It's fixed here.)
      """,
      hints=["(2) is an f-string; the single quotes around the name and position are part of the text.", "(5) should print `Are the employees equal? False`."],
      explanation="""
        The exact `__repr__` format is where marks are lost: quotes around the strings, none around the number. Creating an object passes the arguments in the order `__init__` lists them. `employee1 == employee2` uses your `__eq__`.
      """,
    ),
]

if __name__ == "__main__":
    write_all(EX)
