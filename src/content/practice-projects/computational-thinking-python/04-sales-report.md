---
title: Sales report from a CSV file
subject: computational-thinking-python
order: 4
level: exam
lectures:
- 2
- 7
- 10
topics:
- files
- split
- dictionaries
- exceptions
- sorting with key
summary: Read a shop's sales from a CSV file, total the revenue per product, find the best seller and write a report file.
setup: |
  with open("sales.csv", "w") as f:
      f.write("date,product,quantity,price\n")
      f.write("2025-01-02,apples,3,0.5\n")
      f.write("2025-01-02,bread,1,2.2\n")
      f.write("2025-01-03,apples,4,0.5\n")
      f.write("2025-01-03,milk,2,1.1\n")
      f.write("2025-01-04,bread,2,2.2\n")
starter: |
  # Sales report
  # A file sales.csv already exists. Each line after the header looks like:
  # 2025-01-02,apples,3,0.5   (date, product, quantity, price)

  def parse_line(line):
      # Return (date, product, quantity as int, price as float).
      pass
stages:
- title: Read one line
  task: |
    Finish `parse_line(line)`. It takes one line of the file, like `"2025-01-02,apples,3,0.5\n"`, and returns a tuple `(date, product, quantity, price)` with the quantity as an `int` and the price as a `float`.

    The line may end with a newline, so strip it first.
  hints:
  - '`line.strip().split(",")` gives a list of four strings.'
  - 'Unpack them: `date, product, quantity, price = ...`, then convert two of them.'
  tests:
  - call: parse_line("2025-01-02,apples,3,0.5\n")
    expect: ('2025-01-02', 'apples', 3, 0.5)
  - call: parse_line("2025-02-10,bread,12,2.25")
    expect: ('2025-02-10', 'bread', 12, 2.25)
  solution: |
    def parse_line(line):
        date, product, quantity, price = line.strip().split(",")
        return date, product, int(quantity), float(price)
- title: Read the file
  task: |
    Add `read_sales(filename)`: open the file, skip the header line, and return a list of tuples from `parse_line`, one per sale. Ignore blank lines.

    Run it on `"sales.csv"` and print the result to see what you've got.
  hints:
  - '`with open(filename) as f:` closes the file for you.'
  - '`f.readline()` once reads (and so skips) the header; then `for line in f:` reads the rest.'
  tests:
  - name: reads every sale
    check: |
      sales = read_sales("sales.csv")
      assert len(sales) == 5, f"expected 5 sales, got {len(sales)}"
      assert sales[0] == ("2025-01-02", "apples", 3, 0.5), f"first sale was {sales[0]!r}"
  - name: skips the header
    check: |
      assert all(s[1] != "product" for s in read_sales("sales.csv")), "The header line isn't a sale."
  solution: |
    def parse_line(line):
        date, product, quantity, price = line.strip().split(",")
        return date, product, int(quantity), float(price)


    def read_sales(filename):
        sales = []
        with open(filename) as f:
            f.readline()  # skip the header
            for line in f:
                if line.strip():
                    sales.append(parse_line(line))
        return sales
- title: Revenue per product
  task: |
    Add `revenue_by_product(sales)`: a dictionary of product → total revenue (quantity × price, added up over all its sales).

    For the file here, apples made 3.5 (3 × 0.5 + 4 × 0.5).
  hints:
  - Loop with `for date, product, quantity, price in sales:`.
  - '`totals[product] = totals.get(product, 0) + quantity * price`.'
  tests:
  - name: totals
    check: |
      t = revenue_by_product(read_sales("sales.csv"))
      want = {"apples": 3.5, "bread": 6.6, "milk": 2.2}
      assert set(t) == set(want), f"products were {sorted(t)}"
      for k in want:
          assert abs(t[k] - want[k]) < 1e-9, f"{k}: got {t[k]}, expected {want[k]}"
  - call: revenue_by_product([])
    expect: '{}'
  solution: |
    def parse_line(line):
        date, product, quantity, price = line.strip().split(",")
        return date, product, int(quantity), float(price)


    def read_sales(filename):
        sales = []
        with open(filename) as f:
            f.readline()  # skip the header
            for line in f:
                if line.strip():
                    sales.append(parse_line(line))
        return sales


    def revenue_by_product(sales):
        totals = {}
        for date, product, quantity, price in sales:
            totals[product] = totals.get(product, 0) + quantity * price
        return totals
- title: Best seller and report
  task: |
    Finish the program:

    - `write_report(totals, filename)` writes one line per product, **highest revenue first**, like `bread: 6.60` (two decimal places);
    - the main program reads `sales.csv`, prints `Best seller: <product>`, writes `report.txt`, and prints `Report written to report.txt`. If the file is missing it prints `sales.csv is missing` instead of crashing.
  hints:
  - '`sorted(totals, key=totals.get, reverse=True)` gives the products from biggest revenue down.'
  - '`f"{value:.2f}"` formats to two decimal places.'
  - Wrap the reading in `try:` / `except FileNotFoundError:`.
  tests:
  - name: report file
    check: |
      write_report({"apples": 3.5, "bread": 6.6, "milk": 2.2}, "out.txt")
      lines = open("out.txt").read().splitlines()
      assert lines == ["bread: 6.60", "apples: 3.50", "milk: 2.20"], f"report was {lines}"
  - name: main program
    contains:
    - 'Best seller: bread'
    - Report written to report.txt
  solution: |
    def parse_line(line):
        date, product, quantity, price = line.strip().split(",")
        return date, product, int(quantity), float(price)


    def read_sales(filename):
        sales = []
        with open(filename) as f:
            f.readline()  # skip the header
            for line in f:
                if line.strip():
                    sales.append(parse_line(line))
        return sales


    def revenue_by_product(sales):
        totals = {}
        for date, product, quantity, price in sales:
            totals[product] = totals.get(product, 0) + quantity * price
        return totals


    def write_report(totals, filename):
        with open(filename, "w") as f:
            for product in sorted(totals, key=totals.get, reverse=True):
                f.write(f"{product}: {totals[product]:.2f}\n")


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
---

## Take it further

- Revenue per **day** as well as per product.
- Skip (and count) lines that can't be parsed, using `try`/`except ValueError`, instead of crashing.
- Ask the user for the file name, and keep asking until they give one that exists.
