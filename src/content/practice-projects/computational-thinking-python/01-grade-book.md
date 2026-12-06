---
title: Grade book
subject: computational-thinking-python
order: 1
level: warm-up
lectures:
- 3
- 4
- 6
- 7
topics:
- if/elif
- while loops
- lists
- functions
- dictionaries
summary: 'Read a class''s exam scores and print a report: average, highest, lowest and how many got each letter grade.'
starter: |
  # Grade book
  # You'll build this program in four stages. Each stage adds one piece.

  def letter(score):
      # Return "A", "B", "C", "D" or "F" for a score from 0 to 100.
      pass
stages:
- title: Score to letter
  task: |
    Finish `letter(score)`. It returns `"A"` for 90 and above, `"B"` for 80 to 89, `"C"` for 70 to 79, `"D"` for 60 to 69 and `"F"` below 60.

    Check the boundaries: 90 is an A, 89 is a B.
  hints:
  - Use `if` / `elif` / `else`, starting with the highest grade. Once one branch matches, the rest are skipped.
  - '`if score >= 90: return "A"` then `elif score >= 80: return "B"` and so on.'
  tests:
  - call: letter(95)
    expect: '''A'''
  - call: letter(90)
    expect: '''A'''
  - call: letter(89)
    expect: '''B'''
  - call: letter(70)
    expect: '''C'''
  - call: letter(65)
    expect: '''D'''
  - call: letter(59)
    expect: '''F'''
  - call: letter(0)
    expect: '''F'''
  solution: |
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
- title: Read the scores
  task: |
    Add a function `read_scores()` that keeps asking `Score (-1 to finish): ` and returns a list of the scores as integers. It stops when the user types `-1` (don't add the -1).

    A score below 0 or above 100 isn't added: print `Scores must be between 0 and 100` and keep asking.
  hints:
  - 'A `while True:` loop with a `return` inside works well: return the list when you read -1.'
  - Convert each input with `int(...)` before comparing it.
  - Check the range with `0 <= score <= 100`.
  tests:
  - name: reads until -1
    call: read_scores()
    stdin:
    - '80'
    - '95'
    - '-1'
    expect: '[80, 95]'
  - name: no scores
    call: read_scores()
    stdin:
    - '-1'
    expect: '[]'
  - name: skips out-of-range scores
    call: read_scores()
    stdin:
    - '150'
    - '70'
    - '-5'
    - '-1'
    expect: '[70]'
  solution: |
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
- title: Average, highest, lowest
  task: |
    Add `summary(scores)`. It returns a tuple `(average, highest, lowest)`, with the average rounded to 1 decimal place.

    For `[70, 85, 90]` it returns `(81.7, 90, 70)`.
  hints:
  - '`sum`, `len`, `max` and `min` do most of the work.'
  - 'Return several values with `return a, b, c`: that''s a tuple.'
  - '`round(x, 1)` rounds to one decimal place.'
  tests:
  - call: summary([70, 85, 90])
    expect: (81.7, 90, 70)
  - call: summary([50])
    expect: (50.0, 50, 50)
  solution: |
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


    def summary(scores):
        average = sum(scores) / len(scores)
        return round(average, 1), max(scores), min(scores)
- title: The full report
  task: |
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
  hints:
  - 'Count with a dictionary: `counts[g] = counts.get(g, 0) + 1`.'
  - 'Unpack the tuple: `average, highest, lowest = summary(scores)`.'
  - Loop over the string `"ABCDF"` to print every letter, using `counts.get(g, 0)` for missing ones.
  tests:
  - call: letter_counts([95, 72, 75, 40])
    expect: '{''A'': 1, ''C'': 2, ''F'': 1}'
  - name: the full report
    stdin:
    - '70'
    - '85'
    - '90'
    - '-1'
    contains:
    - 'Average: 81.7'
    - 'Highest: 90'
    - 'Lowest: 70'
    - 'A: 1'
    - 'B: 1'
    - 'C: 1'
    - 'D: 0'
    - 'F: 0'
  - name: no scores
    stdin:
    - '-1'
    contains:
    - No scores entered
  solution: |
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


    def summary(scores):
        average = sum(scores) / len(scores)
        return round(average, 1), max(scores), min(scores)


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
---

## Take it further

- Ask for each student's **name** as well, store `(name, score)` pairs, and print who got the top score.
- Print a little bar chart: `A: ***` with one star per student.
- Save the scores to a file (Lecture 10) and load them again next time.
