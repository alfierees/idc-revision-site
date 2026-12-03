---
title: "London Underground: stations and fares"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 72
topics:
  - "dict from input"
  - "abs"
  - "if/elif"
source: "2025 Moed A, Q2 a + b (15 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
starter: |
  def create_underground_stations(n):
      pass


  def calculate_trip_cost(station_zones, origin, destination):
      pass
solution: |
  def create_underground_stations(n):
      stations = {}
      for i in range(n):
          name = input("Enter the station's name: ")
          zone = int(input("Enter the station's fare zone: "))
          stations[name] = zone
      return stations


  def calculate_trip_cost(station_zones, origin, destination):
      diff = abs(station_zones[origin] - station_zones[destination])
      if diff == 0:
          return 2.50
      elif diff == 1:
          return 3.00
      elif diff == 2:
          return 3.80
      else:
          return 5.00
setup: |
  ZONES = {'Oxford Circus': 1, 'Wembley Park': 4, 'Westminster': 1, 'Camden Town': 2, 'Brixton': 2, 'Ealing': 3}
tests:
  - name: "a. builds the dictionary from input"
    stdin: ["Oxford Circus", "1", "Wembley Park", "4", "Westminster", "1", "Camden Town", "2"]
    check: |
      d = create_underground_stations(4)
      assert d == {'Oxford Circus': 1, 'Wembley Park': 4, 'Westminster': 1, 'Camden Town': 2}, f"got {d}"
  - name: "a. zones are stored as ints"
    stdin: ["Bank", "1"]
    check: |
      d = create_underground_stations(1)
      assert d == {"Bank": 1}, f"expected {{'Bank': 1}}, got {d!r}"
  - call: "calculate_trip_cost(ZONES, 'Oxford Circus', 'Wembley Park')"
    expect: "5.0"
  - call: "calculate_trip_cost(ZONES, 'Oxford Circus', 'Westminster')"
    expect: "2.5"
  - call: "calculate_trip_cost(ZONES, 'Camden Town', 'Westminster')"
    expect: "3.0"
  - call: "calculate_trip_cost(ZONES, 'Ealing', 'Westminster')"
    expect: "3.8"
  - name: "direction doesn't matter"
    call: "calculate_trip_cost(ZONES, 'Westminster', 'Ealing')"
    expect: "3.8"
hints:
  - "Convert the zone with `int(...)` before storing it."
  - "`abs(zone1 - zone2)` makes the direction irrelevant."
explanation: |
  Part a is the "dictionary from input" pattern: loop `n` times, read a key and a value, store. Part b is an `if/elif/else` ladder on `abs(...)`; the final `else` covers "3 or more" without another comparison.
---

- **a.** `create_underground_stations(n)` asks for `n` stations (name, then fare zone 1 to 6) and returns a dictionary `{name: zone}`.
- **b.** `calculate_trip_cost(station_zones, origin, destination)` returns the fare as a float from the zone difference: same zone 2.50, one zone 3.00, two zones 3.80, three or more 5.00.

Prompts used in the paper: `Enter the station's name: ` and `Enter the station's fare zone: `.
