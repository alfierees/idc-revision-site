---
title: "Share valuation"
subject: computational-thinking-python
kind: "write"
level: "core"
order: 52
topics:
  - "functions"
  - "percentages"
  - "compound growth"
source: "2023 Moed A, Q2 a, b, c (17 pts)"
paper: "pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a"
mock: true
starter: |
  def company_value(sharePrice, sharesNum):
      pass


  def isDiscount(sharePrice, val, dis):
      pass


  def valuation(val, years, growth):
      pass
solution: |
  def company_value(sharePrice, sharesNum):
      return sharePrice * sharesNum


  def isDiscount(sharePrice, val, dis):
      return sharePrice <= val - val * dis / 100


  def valuation(val, years, growth):
      return val * (1 + growth / 100) ** years
tests:
  - call: "company_value(100, 20000)"
    expect: "2000000"
  - call: "isDiscount(60, 100, 30)"
    expect: "True"
  - call: "isDiscount(60, 100, 50)"
    expect: "False"
  - name: "exactly the discount counts"
    call: "isDiscount(70, 100, 30)"
    expect: "True"
  - call: "valuation(100, 2, 50)"
    expect: "225.0"
  - call: "valuation(80, 1, 10)"
    expect: "88.0"
hints:
  - "\"At least dis percent below\" means `sharePrice <= val * (1 - dis / 100)`."
  - "Compound growth multiplies by `(1 + growth / 100)` once per year: use `**`."
explanation: |
  These are one-liners once the maths is right. The common slips: using `<` instead of `<=` for "or more", and simple growth (`val * (1 + growth * years / 100)` = 200) instead of compound (225).
---

- **a.** `company_value(sharePrice, sharesNum)` returns price times number of shares (100 and 20,000 give 2,000,000).
- **b.** `isDiscount(sharePrice, val, dis)` returns `True` if the market price is at least `dis` percent below the estimated value `val`. `isDiscount(60, 100, 30)` is `True` (a 40% discount); `isDiscount(60, 100, 50)` is `False`.
- **c.** `valuation(val, years, growth)` returns the value after `years` years of `growth` percent growth per year (compound): `valuation(100, 2, 50)` is `225`.
