---
title: "Roll the dice"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 11
order: 3
topics:
  - "random"
  - "dict"
  - "simulation"
starter: |
  import random


  def roll_two_dice(times):
      # return a dict: total (2..12) -> how many times it came up
      pass
solution: |
  import random


  def roll_two_dice(times):
      counts = {}
      for _ in range(times):
          total = random.randint(1, 6) + random.randint(1, 6)
          counts[total] = counts.get(total, 0) + 1
      return counts
tests:
  - name: "the counts add up to the number of rolls"
    check: |
      r = roll_two_dice(500)
      assert isinstance(r, dict), "return a dictionary"
      assert sum(r.values()) == 500, f"500 rolls should give counts adding to 500, got {sum(r.values())}"
  - name: "every total is between 2 and 12"
    check: |
      r = roll_two_dice(2000)
      assert all(2 <= k <= 12 for k in r), f"impossible totals: {[k for k in r if not 2 <= k <= 12]}"
  - name: "7 is the most common total over many rolls"
    check: |
      r = roll_two_dice(6000)
      assert max(r, key=r.get) == 7, "with two dice, 7 should come up most often: are you adding two separate rolls?"
      assert r.get(2, 0) > 0 and r.get(12, 0) > 0, "2 and 12 should both appear in 6000 rolls"
hints:
  - "`random.randint(1, 6)` includes both 1 and 6."
  - "Roll each die separately and add: `randint(2, 12)` would make every total equally likely, which is wrong."
explanation: |
  Adding two separate rolls is what makes 7 the most likely total (six ways to make it) and 2 or 12 the least likely (one way each). `random.randint(2, 12)` would be a uniform distribution, a classic modelling mistake the tests catch.
---

Simulate rolling **two** dice `times` times. Return a dictionary mapping each total (2 to 12) to how many times it came up. The lecture plotted exactly this; try plotting yours in the scratchpad afterwards.
