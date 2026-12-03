---
title: "Airline discounts (code completion)"
subject: computational-thinking-python
kind: "fill"
level: "exam"
order: 55
topics:
  - "functions"
  - "nested lists"
  - "input"
source: "2023 Moed A, Q5 (10 pts)"
paper: "pp-05-acronyms-share-valuation-bubble-sort-trace-backward-merge-2023-moed-a"
mock: true
starter: |
  def membership_type():
      ans = input('Are you a club member? If so, type "Yes", otherwise, type "No": ')
      if ___:
          tier = input('Please enter your membership tier: "Silver", "Gold" or "Platinum": ')
          if tier == "Silver" or tier == "Gold" or tier == "Platinum":
              return tier
          else:
              print("There is no such tier.")
      return 0


  def get_discount(membership_tiers, tier):
      for i in range(len(membership_tiers)):
          if ___ == tier:
              return ___
      return 0.1


  membership_tiers = [["Silver", 0.2], ["Gold", 0.5], ["Platinum", 0.7]]
  quantity = 2         # the paper: 40 tickets
  original_price = 1300
  customers = 3        # the paper: 50 customers
  for i in range(customers):
      print("Welcome to the Python Airlines winter sale!")
      tier = membership_type()
      if quantity:
          discount = ___
          price = original_price * (___)
          print("The price of your ticket is: ", price)
          quantity -= 1
      else:
          print("Sold out!")
solution: |
  def membership_type():
      ans = input('Are you a club member? If so, type "Yes", otherwise, type "No": ')
      if ans == "Yes":
          tier = input('Please enter your membership tier: "Silver", "Gold" or "Platinum": ')
          if tier == "Silver" or tier == "Gold" or tier == "Platinum":
              return tier
          else:
              print("There is no such tier.")
      return 0


  def get_discount(membership_tiers, tier):
      for i in range(len(membership_tiers)):
          if membership_tiers[i][0] == tier:
              return membership_tiers[i][1]
      return 0.1


  membership_tiers = [["Silver", 0.2], ["Gold", 0.5], ["Platinum", 0.7]]
  quantity = 2         # the paper: 40 tickets
  original_price = 1300
  customers = 3        # the paper: 50 customers
  for i in range(customers):
      print("Welcome to the Python Airlines winter sale!")
      tier = membership_type()
      if quantity:
          discount = get_discount(membership_tiers, tier)
          price = original_price * (1 - discount)
          print("The price of your ticket is: ", price)
          quantity -= 1
      else:
          print("Sold out!")
tests:
  - name: "Gold member, non-member, then sold out"
    stdin: ["Yes", "Gold", "No", "No"]
    contains: ["The price of your ticket is:  650.0", "The price of your ticket is:  1170.0", "Sold out!"]
  - name: "Platinum and an unknown tier"
    stdin: ["Yes", "Platinum", "Yes", "Diamond", "No"]
    contains: ["The price of your ticket is:  390.0", "There is no such tier.", "The price of your ticket is:  1170.0"]
  - call: "get_discount([[\"Silver\", 0.2], [\"Gold\", 0.5]], \"Silver\")"
    expect: "0.2"
hints:
  - "`membership_tiers[i]` is a pair like `[\"Gold\", 0.5]`: index 0 is the name, index 1 the discount."
  - "A 50% discount means paying `1 - 0.5` of the price."
explanation: |
  (1) `ans == "Yes"`, (2) `membership_tiers[i][0]`, (3) `membership_tiers[i][1]`, (4) `get_discount(membership_tiers, tier)`, (5) `1 - discount`. Non-members get `tier = 0`, which matches no tier, so the loop falls through to the default 0.1.
---

Flights cost 1300 at a 10% discount; club members get Silver 20%, Gold 50%, Platinum 70%. Fill the five blanks. (The loop is shortened to 3 customers and 2 tickets so you can test it by hand; the logic is the paper's.)
