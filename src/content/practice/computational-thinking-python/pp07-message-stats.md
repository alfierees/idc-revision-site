---
title: "Message statistics"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 71
topics:
  - "split"
  - "dict"
  - "max/min key=len"
  - "main program"
source: "2025 Moed A, Q1 a, b, c (30 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
starter: |
  def count_long_words(message, min_length):
      pass


  def process_messages(messages):
      pass


  messages = ["Hi there!", "Welcome to Python class", "OK"]
  # c. write the main program here
solution: |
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
tests:
  - call: "count_long_words(\"Welcome to Python class\", 6)"
    expect: "2"
  - call: "count_long_words(\"a bb ccc\", 2)"
    expect: "2"
  - call: "count_long_words(\"\", 1)"
    expect: "0"
  - call: "process_messages([\"Hi there!\", \"Welcome to Python class\", \"OK\"])"
    expect: "{'total_messages': 3, 'longest_message': 'Welcome to Python class', 'shortest_message': 'OK'}"
  - call: "process_messages([\"abc\"])"
    expect: "{'total_messages': 1, 'longest_message': 'abc', 'shortest_message': 'abc'}"
  - name: "c. the main program's output"
    stdout: |
      Messages Analysis:
      {'total_messages': 3, 'longest_message': 'Welcome to Python class', 'shortest_message': 'OK'}
      Long Word Count in Each Message:
      'Hi there!': 1
      'Welcome to Python class': 2
      'OK': 0
hints:
  - "`max(messages, key=len)` finds the longest string."
  - "In part c, the quotes around each message are part of the text you print: `f\"'{m}': ...\"`."
explanation: |
  Part a is a counting loop over `split()`. Part b builds a dictionary literal; `max`/`min` with `key=len` compare by length. Part c reuses both functions and must match the format exactly, quotes included. Note `"there!"` has 6 characters, so `'Hi there!'` has one long word.
---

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
