---
title: "BankAccount"
subject: computational-thinking-python
kind: "write"
level: "core"
lecture: 9
order: 2
topics:
  - "class"
  - "methods"
  - "attributes"
mock: true
starter: |
  class BankAccount:
      def __init__(self, owner, balance=0):
          pass

      def deposit(self, amount):
          pass

      def withdraw(self, amount):
          pass
solution: |
  class BankAccount:
      def __init__(self, owner, balance=0):
          self.owner = owner
          self.balance = balance

      def deposit(self, amount):
          self.balance += amount

      def withdraw(self, amount):
          if amount > self.balance:
              return False
          self.balance -= amount
          return True
tests:
  - name: "new account"
    check: |
      a = BankAccount("Noa")
      assert a.owner == "Noa", "owner should be stored in self.owner"
      assert a.balance == 0, "balance should start at 0 by default"
      b = BankAccount("Tal", 50)
      assert b.balance == 50, "BankAccount('Tal', 50) should start with balance 50"
  - name: "deposit adds"
    check: |
      a = BankAccount("Noa", 10)
      a.deposit(25)
      assert a.balance == 35, f"after depositing 25 into 10 the balance should be 35, not {a.balance}"
  - name: "withdraw within balance"
    check: |
      a = BankAccount("Noa", 100)
      ok = a.withdraw(30)
      assert ok is True, "withdraw should return True when it succeeds"
      assert a.balance == 70, f"balance should be 70, not {a.balance}"
  - name: "withdraw too much"
    check: |
      a = BankAccount("Noa", 20)
      ok = a.withdraw(50)
      assert ok is False, "withdraw should return False when there isn't enough money"
      assert a.balance == 20, "a failed withdrawal must not change the balance"
  - name: "accounts are separate"
    check: |
      a = BankAccount("A", 10)
      b = BankAccount("B", 10)
      a.deposit(5)
      assert b.balance == 10, "depositing into one account must not change another"
hints:
  - "Store values on the object with `self.owner = owner`."
  - "Inside methods, always read and write `self.balance`, not a plain `balance`."
explanation: |
  Each object keeps its own attributes, which methods reach through `self`. Checking the balance before subtracting, and returning a boolean, lets the caller know whether the withdrawal happened.
---

Complete the class:

- `BankAccount(owner, balance=0)` stores `owner` and `balance` as attributes.
- `deposit(amount)` adds to the balance.
- `withdraw(amount)` takes money out and returns `True`, but if there isn't enough money it changes nothing and returns `False`.
