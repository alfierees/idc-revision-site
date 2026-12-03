---
title: "Keys are unique"
subject: computational-thinking-python
kind: "predict"
level: "warm-up"
lecture: 7
order: 2
topics:
  - "dict"
  - "keys"
  - "get"
code: |
  phone = {"David": "050", "Rina": "052"}
  phone["David"] = "054"
  phone["Tom"] = "053"
  print(len(phone), phone["David"])
  print(phone.get("Noa"), phone.get("Noa", "unknown"))
  print(list(phone.keys()))
  print("Rina" in phone, "052" in phone)
output: |-
  3 054
  None unknown
  ['David', 'Rina', 'Tom']
  True False
hints:
  - "Assigning to an existing key **overwrites** it."
  - "`in` on a dictionary checks the **keys**, not the values."
explanation: |
  Keys are unique, so the second `"David"` assignment replaces the old number instead of adding an entry. `get` returns `None` (or your default) for a missing key instead of crashing. Dictionaries keep insertion order, and `in` looks at keys only.
---

Predict the output. (The lecture's "David Cohen" trap is in here.)
