---
title: "The Employee class (code completion)"
subject: computational-thinking-python
kind: "fill"
level: "exam"
order: 76
topics:
  - "class"
  - "__repr__"
  - "__eq__"
  - "f-strings"
source: "2025 Moed A, Q5 (10 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
starter: |
  class Employee:
      def __init__(self, name, position, base_salary):
          self.name = name
          ___
          self.base_salary = base_salary

      def __repr__(self):
          return ___

      def __eq__(self, other):
          if not isinstance(other, Employee):
              return False
          return self.name == other.name and self.position == other.position and \
              self.base_salary == other.base_salary

      def calculate_bonus(self):
          return ___


  employee1 = ___
  employee2 = Employee("John Doe", "Developer", 75000)

  print(f"Employee 1: {employee1}")
  print(f"Employee 2: {employee2}")
  print(f"Bonus for employee 1: ${employee1.calculate_bonus():.2f}")
  ___
solution: |
  class Employee:
      def __init__(self, name, position, base_salary):
          self.name = name
          self.position = position
          self.base_salary = base_salary

      def __repr__(self):
          return f"Employee(name='{self.name}', position='{self.position}', base_salary={self.base_salary})"

      def __eq__(self, other):
          if not isinstance(other, Employee):
              return False
          return self.name == other.name and self.position == other.position and \
              self.base_salary == other.base_salary

      def calculate_bonus(self):
          return self.base_salary * 0.1


  employee1 = Employee("Jane Smith", "Senior Developer", 85000)
  employee2 = Employee("John Doe", "Developer", 75000)

  print(f"Employee 1: {employee1}")
  print(f"Employee 2: {employee2}")
  print(f"Bonus for employee 1: ${employee1.calculate_bonus():.2f}")
  print("Are the employees equal?", employee1 == employee2)
tests:
  - name: "the paper's expected output"
    stdout: |
      Employee 1: Employee(name='Jane Smith', position='Senior Developer', base_salary=85000)
      Employee 2: Employee(name='John Doe', position='Developer', base_salary=75000)
      Bonus for employee 1: $8500.00
      Are the employees equal? False
  - name: "== compares attributes"
    call: "Employee(\"A\", \"B\", 1) == Employee(\"A\", \"B\", 1)"
    expect: "True"
hints:
  - "(2) is an f-string; the single quotes around the name and position are part of the text."
  - "(5) should print `Are the employees equal? False`."
explanation: |
  The exact `__repr__` format is where marks are lost: quotes around the strings, none around the number. Creating an object passes the arguments in the order `__init__` lists them. `employee1 == employee2` uses your `__eq__`.
---

Fill the blanks: (1) store the position, (2) return the representation in exactly this format: `Employee(name='John Doe', position='Developer', base_salary=75000)`, (3) the bonus is 10% of the base salary, (4) create Jane Smith, Senior Developer, 85000, (5) print whether the two employees are equal.

(The paper's `__eq__` has a typo, `self.base_salary = other.base_salary` with a single `=`, which is a syntax error. It's fixed here.)
