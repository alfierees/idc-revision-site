---
title: Budget tracker
subject: computational-thinking-python
order: 3
level: core
lectures:
- 7
- 9
- 10
topics:
- classes
- dictionaries
- exceptions
- input validation
summary: A class that tracks spending against a monthly budget, totals it by category, and a menu program that survives bad input.
starter: |
  # Budget tracker

  class Budget:
      def __init__(self, limit):
          # Store the limit and an empty list of expenses.
          pass
stages:
- title: The Budget class
  task: |
    Finish the `Budget` class:

    - `__init__(self, limit)` stores the monthly limit and starts an empty list of expenses;
    - `add(self, category, amount)` stores the expense as a `(category, amount)` tuple and returns `True`. An amount of 0 or less isn't stored: return `False`;
    - `total(self)` returns the sum of all amounts.
  hints:
  - 'Store things on `self`: `self.limit = limit` and `self.expenses = []`.'
  - '`self.expenses.append((category, amount))`: note the double brackets, it''s one tuple.'
  - In `total`, loop over the tuples and add up the second item, or use `sum(amount for category, amount in self.expenses)`.
  tests:
  - name: add and total
    check: |
      b = Budget(500)
      assert b.add("food", 20) is True, "add should return True"
      b.add("rent", 300)
      assert b.total() == 320, f"total() gave {b.total()}, expected 320"
  - name: rejects amounts of 0 or less
    check: |
      b = Budget(100)
      assert b.add("food", 0) is False, "add should return False for 0"
      assert b.add("food", -5) is False, "add should return False for a negative amount"
      assert b.total() == 0, "rejected amounts must not be counted"
  - name: new budget is empty
    check: |
      assert Budget(50).total() == 0
  solution: |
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
- title: How much is left?
  task: |
    Add two methods:

    - `remaining(self)`: the limit minus what's been spent;
    - `over_budget(self)`: `True` if more than the limit has been spent.
  hints:
  - Reuse `self.total()` instead of adding everything up again.
  tests:
  - name: remaining
    check: |
      b = Budget(100)
      b.add("food", 30)
      assert b.remaining() == 70, f"remaining() gave {b.remaining()}"
  - name: over budget
    check: |
      b = Budget(100)
      b.add("food", 100)
      assert b.over_budget() is False, "Exactly at the limit isn't over"
      b.add("food", 1)
      assert b.over_budget() is True
  solution: |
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

        def remaining(self):
            return self.limit - self.total()

        def over_budget(self):
            return self.total() > self.limit
- title: Spending by category
  task: |
    Add:

    - `by_category(self)`: a dictionary of category → total spent, for example `{"food": 50, "rent": 300}`;
    - `biggest_category(self)`: the category with the most spending, or `None` if nothing has been spent.
  hints:
  - 'Same counting pattern as a word counter: `totals[category] = totals.get(category, 0) + amount`.'
  - '`max(totals, key=totals.get)` gives the key with the biggest value. Or loop and remember the best so far.'
  tests:
  - name: by_category
    check: |
      b = Budget(1000)
      b.add("food", 20); b.add("rent", 300); b.add("food", 30)
      assert b.by_category() == {"food": 50, "rent": 300}, f"by_category() gave {b.by_category()}"
  - name: biggest_category
    check: |
      b = Budget(1000)
      assert b.biggest_category() is None, "Nothing spent yet: return None"
      b.add("food", 20); b.add("fun", 15); b.add("fun", 10)
      assert b.biggest_category() == "fun", f"biggest_category() gave {b.biggest_category()!r}"
  solution: |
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

        def remaining(self):
            return self.limit - self.total()

        def over_budget(self):
            return self.total() > self.limit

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
- title: The program
  task: |
    Write `main()` and call it at the bottom:

    1. Ask `Monthly budget: ` and make a `Budget`.
    2. Keep asking `Expense as category,amount (or done): ` until the user types `done`. Split the line on the comma. If there aren't exactly two parts print `Please type it like food,12.5`; if the amount isn't a number print `The amount must be a number`. Either way, keep going.
    3. At the end print `Spent:`, `Left:`, `Over budget!` (only if it is), and `Biggest category:`.

    Bad input must never crash the program.
  hints:
  - '`try: amount = float(parts[1])` / `except ValueError:` catches a non-number.'
  - '`continue` jumps back to the top of the loop after printing a message.'
  - '`float(input(...))` for the budget, so `500` and `500.5` both work.'
  tests:
  - name: normal use
    stdin:
    - '100'
    - food,30
    - fun,20
    - done
    contains:
    - 'Spent: 50.0'
    - 'Left: 50.0'
    - 'Biggest category: food'
  - name: survives bad input
    stdin:
    - '100'
    - food 30
    - food,lots
    - food,120
    - done
    contains:
    - Please type it like food,12.5
    - The amount must be a number
    - Over budget!
  solution: |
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

        def remaining(self):
            return self.limit - self.total()

        def over_budget(self):
            return self.total() > self.limit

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
---

## Take it further

- Add a `largest_expense()` method that returns the single biggest `(category, amount)`.
- Let the user type `report` at any time to see spending by category so far.
- Save the expenses to a CSV file when the program ends and load them when it starts.
