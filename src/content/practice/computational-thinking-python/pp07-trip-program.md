---
title: "London Underground: the trip program"
subject: computational-thinking-python
kind: "write"
level: "exam"
order: 73
topics:
  - "main program"
  - "accumulators"
  - "frequency dict"
source: "2025 Moed A, Q2c (15 pts)"
paper: "pp-07-message-stats-london-underground-fares-trace-tables-employee-class-2025-moed-a"
mock: true
starter: |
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


  # Write the main program below (parts 1-6 of the question).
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


  n = int(input("Enter the number of stations: "))
  station_zones = create_underground_stations(n)
  m = int(input("Enter the number of trips: "))
  total = 0
  per_fare = {}
  for _ in range(m):
      origin = input("Enter the origin station: ")
      destination = input("Enter the destination station: ")
      fare = calculate_trip_cost(station_zones, origin, destination)
      print(f"Origin: {origin}, Destination: {destination}, Fare: £{fare:g}")
      total += fare
      per_fare[fare] = per_fare.get(fare, 0) + 1
  print(f"Total cost: £{total:g}")
  if m > 0:
      print(f"Average cost: £{total / m:g}")
  print("Trips per fare:")
  for fare, count in per_fare.items():
      print(f"£{fare:g}: {count} trip(s)")
tests:
  - name: "the paper's example"
    stdin: ["4", "Oxford Circus", "1", "Wembley Park", "4", "Westminster", "1", "Camden Town", "2", "3", "Oxford Circus", "Wembley Park", "Oxford Circus", "Westminster", "Camden Town", "Westminster"]
    contains: ["Fare: £5", "Fare: £2.5", "Fare: £3", "Total cost: £10.5", "Average cost: £3.5", "1 trip(s)"]
  - name: "repeated fares are counted together"
    stdin: ["2", "A", "1", "B", "1", "2", "A", "B", "B", "A"]
    contains: ["Total cost: £5", "Average cost: £2.5", "2 trip(s)"]
hints:
  - "Two accumulators (total and a fare-count dictionary) updated inside the trips loop."
  - "`f\"{5.0:g}\"` prints `5` and `f\"{2.5:g}\"` prints `2.5`, matching the paper's output."
explanation: |
  This is the 15-point "main program" question: reuse the functions, keep a running total and a frequency dictionary inside one loop, and print the summary after the loop. The `:g` format drops a pointless `.0`.
---

The two functions are given. Write the program that:

1. asks for `n` and builds the station dictionary with `create_underground_stations`;
2. asks for the number of trips `m`;
3. for each trip, asks for origin and destination and prints the fare;
4. prints the total fare and 5. the average fare;
6. counts how many trips had each fare (use a dictionary) and prints the counts.

```text
Origin: Oxford Circus, Destination: Wembley Park, Fare: £5
...
Total cost: £10.5
Average cost: £3.5
Trips per fare:
£5: 1 trip(s)
£2.5: 1 trip(s)
£3: 1 trip(s)
```
