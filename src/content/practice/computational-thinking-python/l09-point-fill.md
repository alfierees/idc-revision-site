---
title: "A Point class"
subject: computational-thinking-python
kind: "fill"
level: "warm-up"
lecture: 9
order: 1
topics:
  - "class"
  - "__init__"
  - "self"
  - "__repr__"
starter: |
  class Point:
      def __init__(___, x, y):
          self.x = ___
          self.y = y

      def __repr__(self):
          return f"Point({self.x}, {___})"

      def distance_to_origin(self):
          return (self.x ** 2 + self.y ** 2) ** 0.5


  p = ___(3, 4)
  print(p, p.___())
solution: |
  class Point:
      def __init__(self, x, y):
          self.x = x
          self.y = y

      def __repr__(self):
          return f"Point({self.x}, {self.y})"

      def distance_to_origin(self):
          return (self.x ** 2 + self.y ** 2) ** 0.5


  p = Point(3, 4)
  print(p, p.distance_to_origin())
tests:
  - name: "prints the point and its distance"
    stdout: |
      Point(3, 4) 5.0
  - call: "repr(Point(-1, 2))"
    expect: "'Point(-1, 2)'"
hints:
  - "Every method's first parameter is the object itself, called `self` by convention."
  - "Attributes are read with `self.`; methods are called with brackets."
explanation: |
  `__init__` receives the new object as `self` and stores the arguments as attributes. `__repr__` decides how the object prints. You create an object by calling the class like a function, and call a method with `object.method()`, where Python passes `self` for you.
---

Fill the blanks to finish the class from the lecture's `Point` example. The program should print `Point(3, 4) 5.0`.
