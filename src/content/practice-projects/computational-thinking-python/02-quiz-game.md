---
title: Quiz game
subject: computational-thinking-python
order: 2
level: warm-up
lectures:
- 2
- 3
- 4
- 5
- 6
topics:
- strings
- functions
- tuples
- for loops
- f-strings
summary: 'A question-and-answer game: ask questions from a list, accept answers in any capitals, keep score and give a message at the end.'
starter: |
  # Quiz game

  def ask(question, answer):
      # Ask the question, check the reply, return True or False.
      pass
stages:
- title: One question
  task: |
    Finish `ask(question, answer)`. It asks the question with `input` (the question plus a space), then:

    - if the reply matches the answer, ignoring capitals and spaces around it, it prints `Correct!` and returns `True`;
    - otherwise it prints `Not quite, the answer is` followed by the answer, and returns `False`.

    So `ask("Capital of France?", "Paris")` accepts `paris` and `  PARIS `.
  hints:
  - '`reply.strip()` removes spaces at the ends; `.lower()` makes the comparison ignore capitals.'
  - 'Lower-case *both* sides: `reply.strip().lower() == answer.lower()`.'
  - '`print("Not quite, the answer is", answer)` puts a space between the two parts for you.'
  tests:
  - name: right answer, odd capitals
    call: ask("Capital of France?", "Paris")
    stdin:
    - pARis
    expect: 'True'
  - name: wrong answer
    call: ask("Capital of France?", "Paris")
    stdin:
    - London
    expect: 'False'
  - name: prints Correct!
    call: ask("Capital of France?", "Paris")
    stdin:
    - paris
    expect: 'True'
    contains:
    - Correct!
  solution: |
    def ask(question, answer):
        reply = input(question + " ")
        if reply.strip().lower() == answer.lower():
            print("Correct!")
            return True
        print("Not quite, the answer is", answer)
        return False
- title: A list of questions
  task: |
    Below `ask`, make a list `QUESTIONS` of `(question, answer)` tuples (at least three: use your own!).

    Then write `run_quiz(questions)`: it asks every question in the list using `ask` and returns how many were right.
  hints:
  - 'Unpack each tuple in the loop header: `for question, answer in questions:`.'
  - '`ask` returns True or False, so `if ask(question, answer): score += 1`.'
  tests:
  - name: all right
    call: run_quiz([("2+2?", "4"), ("Colour of the sky?", "blue")])
    stdin:
    - '4'
    - Blue
    expect: '2'
  - name: one right
    call: run_quiz([("2+2?", "4"), ("Colour of the sky?", "blue")])
    stdin:
    - '5'
    - blue
    expect: '1'
  - name: QUESTIONS has at least 3 pairs
    check: |
      assert isinstance(QUESTIONS, list) and len(QUESTIONS) >= 3, "Make QUESTIONS a list of at least 3 tuples."
      assert all(len(q) == 2 for q in QUESTIONS), "Each item should be a (question, answer) pair."
  solution: |
    def ask(question, answer):
        reply = input(question + " ")
        if reply.strip().lower() == answer.lower():
            print("Correct!")
            return True
        print("Not quite, the answer is", answer)
        return False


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
- title: The final message
  task: |
    Write `grade(score, total)`. It returns a message like:

    ```text
    You scored 2/3 (67%). Well done.
    ```

    The percentage is rounded to a whole number. The last part is `Perfect!` for 100%, `Well done.` for 50% or more, and `Keep practising.` otherwise.
  hints:
  - '`round(100 * score / total)` gives a whole-number percentage.'
  - 'An f-string builds the message neatly: `f"You scored {score}/{total} ({percent}%). {message}"`.'
  tests:
  - call: grade(2, 3)
    expect: '''You scored 2/3 (67%). Well done.'''
  - call: grade(3, 3)
    expect: '''You scored 3/3 (100%). Perfect!'''
  - call: grade(1, 4)
    expect: '''You scored 1/4 (25%). Keep practising.'''
  solution: |
    def ask(question, answer):
        reply = input(question + " ")
        if reply.strip().lower() == answer.lower():
            print("Correct!")
            return True
        print("Not quite, the answer is", answer)
        return False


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


    def grade(score, total):
        percent = round(100 * score / total)
        if percent == 100:
            message = "Perfect!"
        elif percent >= 50:
            message = "Well done."
        else:
            message = "Keep practising."
        return f"You scored {score}/{total} ({percent}%). {message}"
- title: Play it
  task: |
    Add the main program at the bottom: run the quiz on `QUESTIONS` and print the message from `grade`.

    Then one more function for revision: `missed(questions, replies)` takes the questions and a list of the replies given, and returns a list of the questions that were answered wrongly (same matching rules as `ask`).
  hints:
  - '`score = run_quiz(QUESTIONS)` then `print(grade(score, len(QUESTIONS)))`.'
  - '`zip(questions, replies)` walks the two lists side by side: `for (question, answer), reply in zip(questions, replies):`.'
  tests:
  - call: missed([("2+2?", "4"), ("Sky?", "blue"), ("def?", "def")], ["4", "green", " DEF"])
    expect: '[''Sky?'']'
  - name: the game runs
    stdin:
    - x
    - x
    - x
    - x
    - x
    - x
    - x
    - x
    - x
    - x
    contains:
    - You scored 0/
  solution: |
    def ask(question, answer):
        reply = input(question + " ")
        if reply.strip().lower() == answer.lower():
            print("Correct!")
            return True
        print("Not quite, the answer is", answer)
        return False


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


    def grade(score, total):
        percent = round(100 * score / total)
        if percent == 100:
            message = "Perfect!"
        elif percent >= 50:
            message = "Well done."
        else:
            message = "Keep practising."
        return f"You scored {score}/{total} ({percent}%). {message}"


    def missed(questions, replies):
        wrong = []
        for (question, answer), reply in zip(questions, replies):
            if reply.strip().lower() != answer.lower():
                wrong.append(question)
        return wrong


    score = run_quiz(QUESTIONS)
    print(grade(score, len(QUESTIONS)))
---

## Take it further

- Shuffle the questions each game with `random.shuffle` (Lecture 11).
- Give a second chance: if the first reply is wrong, ask once more for half a point.
- Load the questions from a file with one `question,answer` per line (Lecture 10).
