---
title: "Concert seat matrix"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 41
topics:
  - "nested lists"
  - "matrix"
  - "average"
source: "2023 practice exam, Q1 a, b, d (17 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
starter: |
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
solution: |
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
setup: |
  def make_hall():
      hall = [[[] for c in range(4)] for r in range(4)]
      hall[0][1] = ["Michelle Obama", 59]
      hall[3][2] = ["Daniel Craig", 54]
      return hall
tests:
  - name: "a. taken and free seats"
    check: |
      h = make_hall()
      assert is_available(h, 0, 1) is False, "seat (0, 1) is taken, should be False"
      assert is_available(h, 2, 2) is True, "seat (2, 2) is free, should be True"
  - name: "b. booking stores [name, age]"
    check: |
      h = make_hall()
      book_seat(h, 1, 3, "Zendaya", 28)
      assert h[1][3] == ["Zendaya", 28], f"seats[1][3] should be ['Zendaya', 28], got {h[1][3]}"
      assert is_available(h, 1, 3) is False
  - name: "d. average age of buyers"
    check: |
      h = make_hall()
      assert average_age(h) == (59 + 54) / 2, f"expected 56.5, got {average_age(h)}"
      book_seat(h, 2, 0, "Kid", 10)
      assert abs(average_age(h) - 41.0) < 1e-9, f"expected 41.0, got {average_age(h)}"
hints:
  - "A free seat compares equal to `[]`."
  - "For the average, loop over every row, then every seat in the row, and skip the empty ones."
explanation: |
  A seat is free exactly when it equals `[]`. Booking replaces the empty list with `[name, age]` (the function changes the caller's matrix, so it needs no return). The average needs two nested loops over rows and seats, with a sum and a count of only the taken seats.
---

`seats` is a matrix (list of lists). Each seat `seats[i][j]` is either `[name, age]` or, if it's free, an **empty list** `[]`. The paper doesn't name the functions; use these names so the tests can call them:

- **a.** `is_available(seats, row, col)` returns `True` if the seat is free, else `False`.
- **b.** `book_seat(seats, row, col, name, age)` puts the buyer's details in that seat.
- **d.** `average_age(seats)` returns the average age of the buyers (empty seats don't count).

(Part c, the 5-attempt purchase loop, is a good next step to write in the scratchpad.)
