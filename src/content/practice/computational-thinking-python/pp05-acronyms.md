---
title: "Acronyms"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 51
topics:
  - "strings"
  - "split"
  - "lists"
source: "2023 Moed A, Q1 a + b (20 pts)"
paper: "pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a"
mock: true
starter: |
  def acronym(string):
      pass


  def acronyms_list(lst):
      pass
solution: |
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
tests:
  - call: "acronym(\"Natural language processing\")"
    expect: "'NLP'"
  - call: "acronym(\"Taylor Swift\")"
    expect: "'TS'"
  - call: "acronym(\"business administration\")"
    expect: "'BA'"
  - call: "acronyms_list([\"Natural language processing\", \"Taylor Swift\", \"Business administration\"])"
    expect: "['NLP', 'TS', 'BA']"
  - call: "acronyms_list([])"
    expect: "[]"
hints:
  - "`string.split()` gives the words; `w[0].upper()` is a capital initial."
  - "Part b is a loop that calls part a."
explanation: |
  Part b calling part a is exactly what the exam rewards: write the helper once, then reuse it. The list version builds a new list, leaving the original untouched.
---

**a.** `acronym(string)` returns the initials of the words, in capitals: `"Natural language processing"` gives `"NLP"`.

**b.** `acronyms_list(lst)` returns a **new** list with the acronym of each string, in the same order. Reuse part a.
