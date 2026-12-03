---
title: "Phil Dunphy's valuation program"
subject: computational-thinking-python
kind: "fill"
level: "exam"
order: 46
topics:
  - "functions"
  - "input"
  - "lists"
source: "2023 practice exam, Q5 (10 pts)"
paper: "pp-04-concert-seats-in-place-reverse-binary-search-star-triangle-2023-practice-exam"
mock: true
starter: |
  def average(similar_listings):
      return sum(similar_listings) / ___


  def evaluate(bedrooms, bathrooms, average_price):
      if bedrooms > 3 or bathrooms > 2:
          return ___
      elif bedrooms == 1 and bathrooms < 2:
          return average_price - 500000
      else:
          return average_price


  print("This is Phil Dunphy's real estate evaluation program")
  bedrooms = int(input("Please enter the number of bedrooms in the house:"))
  bathrooms = int(input("Please enter the number of bathrooms:"))
  similar_listings = []
  print("Please enter the prices of 10 similar listings in the area:")
  for i in range(10):
      ___
  price = ___
  print("The estimated price of this listing is:", ___)
solution: |
  def average(similar_listings):
      return sum(similar_listings) / len(similar_listings)


  def evaluate(bedrooms, bathrooms, average_price):
      if bedrooms > 3 or bathrooms > 2:
          return average_price + 1000000
      elif bedrooms == 1 and bathrooms < 2:
          return average_price - 500000
      else:
          return average_price


  print("This is Phil Dunphy's real estate evaluation program")
  bedrooms = int(input("Please enter the number of bedrooms in the house:"))
  bathrooms = int(input("Please enter the number of bathrooms:"))
  similar_listings = []
  print("Please enter the prices of 10 similar listings in the area:")
  for i in range(10):
      similar_listings.append(int(input()))
  price = evaluate(bedrooms, bathrooms, average(similar_listings))
  print("The estimated price of this listing is:", price)
tests:
  - name: "luxury: 4 bedrooms"
    stdin: ["4", "1", "300000", "300000", "300000", "300000", "300000", "300000", "300000", "300000", "300000", "300000"]
    contains: ["The estimated price of this listing is: 1300000.0"]
  - name: "small: 1 bedroom, 1 bathroom"
    stdin: ["1", "1", "600000", "800000", "600000", "800000", "600000", "800000", "600000", "800000", "600000", "800000"]
    contains: ["The estimated price of this listing is: 200000.0"]
  - name: "ordinary house"
    stdin: ["2", "2", "100000", "200000", "300000", "400000", "500000", "600000", "700000", "800000", "900000", "1000000"]
    contains: ["The estimated price of this listing is: 550000.0"]
hints:
  - "(1) divide by how many listings there are."
  - "(3) each loop pass reads one price and adds it to the list."
  - "(4) call `evaluate` with the average you get from the other function."
explanation: |
  (1) `len(similar_listings)`, (2) `average_price + 1000000`, (3) `similar_listings.append(int(input()))`, (4) `evaluate(bedrooms, bathrooms, average(similar_listings))`, (5) `price`. Part C questions reward reading the surrounding code: the blanks use names that already exist.
---

A house with **more than 3 bedrooms or more than 2 bathrooms** is luxury and sells for **one million more** than the area average. One bedroom and fewer than 2 bathrooms sells for half a million **less**. Otherwise it sells for the average. Fill the five blanks (the program reads 10 similar prices).
