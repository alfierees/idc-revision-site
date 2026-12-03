---
title: "Law school application (code completion)"
subject: computational-thinking-python
kind: "fill"
level: "exam"
order: 65
topics:
  - "nested lists"
  - "weighted average"
  - "sentinel loop"
source: "2023 Moed B, Q5 (10 pts)"
paper: "pp-06-second-smallest-hotel-nights-selection-sort-trace-gpa-2023-moed-b"
mock: true
starter: |
  def calc_gpa(grades):
      total_credits = 0
      for i in range(len(grades)):
          total_credits += grades[i][1]
      gpa = 0
      for i in range(len(grades)):
          gpa += grades[i][0] * grades[i][1] / ___
      return gpa


  def add_grades(grades):
      print("Please enter the grades and the number of credits of your other courses. Type -1 when you are done.")
      while True:
          grade = int(input("Grade: "))
          if grade == ___:
              break
          credits = int(input("Credits: "))
          grades.append([grade, ___])


  print("Hello, Elle Woods. This program will evaluate your Harvard Law School application.")
  grades = [[94, 4], [80, 2], [100, 6], [92, 4], [89, 2]]
  add_grades(grades)
  lsat = int(input("Please enter your Law School Admission Test score: "))
  recommendations = int(input("How many letters of recommendation do you have? "))
  gpa = ___

  if gpa >= 90 and lsat >= 170 and recommendations >= 2:
      print("Congratulations, you have just been accepted to the Harvard Law School!")
  ___:
      print("Please improve your grades and try again next year.")
solution: |
  def calc_gpa(grades):
      total_credits = 0
      for i in range(len(grades)):
          total_credits += grades[i][1]
      gpa = 0
      for i in range(len(grades)):
          gpa += grades[i][0] * grades[i][1] / total_credits
      return gpa


  def add_grades(grades):
      print("Please enter the grades and the number of credits of your other courses. Type -1 when you are done.")
      while True:
          grade = int(input("Grade: "))
          if grade == -1:
              break
          credits = int(input("Credits: "))
          grades.append([grade, credits])


  print("Hello, Elle Woods. This program will evaluate your Harvard Law School application.")
  grades = [[94, 4], [80, 2], [100, 6], [92, 4], [89, 2]]
  add_grades(grades)
  lsat = int(input("Please enter your Law School Admission Test score: "))
  recommendations = int(input("How many letters of recommendation do you have? "))
  gpa = calc_gpa(grades)

  if gpa >= 90 and lsat >= 170 and recommendations >= 2:
      print("Congratulations, you have just been accepted to the Harvard Law School!")
  else:
      print("Please improve your grades and try again next year.")
tests:
  - name: "accepted"
    stdin: ["-1", "172", "3"]
    contains: ["Congratulations"]
  - name: "extra low grades pull the GPA under 90"
    stdin: ["60", "10", "-1", "175", "3"]
    contains: ["Please improve your grades"]
  - name: "LSAT too low"
    stdin: ["-1", "160", "3"]
    contains: ["Please improve your grades"]
  - call: "calc_gpa([[90, 2], [60, 1]])"
    expect: "80.0"
hints:
  - "A weighted average divides each `grade * credits` by the **total** credits."
  - "The last blank completes the `if` with what happens otherwise."
explanation: |
  (1) `total_credits`, (2) `-1`, (3) `credits`, (4) `calc_gpa(grades)`, (5) `else`. The sentinel `-1` is checked before reading credits, so it's never stored.
---

`grades[i][0]` is a course grade and `grades[i][1]` its credits. Fill the five blanks so the GPA is the credit-weighted average, extra grades are read until `-1`, and the final decision prints correctly.
