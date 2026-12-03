---
title: "Project idea bank"
subject: computational-thinking-python
kind: guide
order: 3
description: "Twenty small programs to build on your own, grouped by what you've covered so far."
---

The [guided projects](/subjects/computational-thinking-python/practice#projects) walk you through a program step by step. These ideas are the next step: just the goal and a starting tip, and you decide how to build it. Build them in the [Scratchpad](/subjects/computational-thinking-python/practice/scratchpad), which saves your code in the browser and can download it as a `.py` file.

Start small: get the simplest version working first, then add features one at a time.

## After Lectures 1 to 3 (input, strings, if, while)

- **Tip calculator.** Ask for the bill and the tip percentage; print the tip and the total, to 2 decimal places. *Tip:* `float(input(...))` and `f"{x:.2f}"`.
- **Number guessing game.** The program picks a secret number (hard-code it for now); the player guesses until right, getting "higher" or "lower" each time, and is told how many guesses it took. *Tip:* a `while` loop with a counter.
- **Password checker.** Ask for a password and say whether it's at least 8 characters, contains a digit, and contains a capital letter. *Tip:* loop over the characters and use `.isdigit()` and `.isupper()`.
- **Times-table quiz.** Ask 5 multiplication questions and give a score at the end.
- **Temperature converter.** Ask whether to go C → F or F → C, then convert. Handle an answer that's neither.

## After Lectures 4 to 6 (lists, loops, functions)

- **Shopping list.** A menu loop: add an item, remove an item, show the list, quit.
- **Statistics of a list.** Read numbers until the user types `done`; print the mean, median and range. Write each as a function.
- **Palindrome checker.** Ignore spaces and capitals, so "Never odd or even" counts.
- **Caesar cipher.** Shift each letter by a number, wrapping from `z` back to `a`. Write `encrypt` and `decrypt` functions. *Tip:* `ord` and `chr`, and `% 26`.
- **Tic-tac-toe board.** Store the board as a list of 3 lists and print it nicely; then add a function that checks whether someone has won.
- **FizzBuzz, then your own rules.** Print 1 to 100 with "Fizz" for multiples of 3, "Buzz" for multiples of 5 and "FizzBuzz" for both; then let the user choose the numbers and words.

## After Lectures 7 to 9 (dictionaries, sets, searching and sorting, classes)

- **Word frequency counter.** Count every word in a paragraph and print the 5 most common. *Tip:* a dictionary, and `sorted(..., key=..., reverse=True)`.
- **Phone book.** Store names and numbers in a dictionary; add, look up, delete, list them alphabetically.
- **Anagram finder.** Given a list of words, group the ones that are anagrams of each other. *Tip:* `"".join(sorted(word))` is the same for anagrams.
- **Student class.** A `Student` with a name and a list of grades, methods `add_grade` and `average`, and a `__str__`. Then a class `Course` holding many students.
- **Bank account with history.** Extend the account idea so every deposit and withdrawal is recorded and can be printed as a statement.
- **Sorting race.** Write bubble sort and selection sort, count how many comparisons each makes on the same list, and compare with the size of the list.

## After Lectures 10 and 11 (files, exceptions, modules)

- **Diary.** Append a dated entry to a text file each run; show the last 5 entries. *Tip:* mode `"a"` and the `datetime` module.
- **Quiz from a file.** Read questions and answers from a file, shuffle them with `random.shuffle`, and ask them.
- **Dice statistics.** Roll two dice 10,000 times with `random.randint`, count each total, and print a bar chart of stars.
- **Gradebook to CSV.** Read students and grades from a CSV file, compute averages, write a new CSV with an average column. Handle a missing file and badly formatted lines without crashing.

## Finished one? Make it better

- Can bad input crash it? Make it impossible.
- Split it into functions, each doing one job.
- Save its data to a file so it survives between runs.
