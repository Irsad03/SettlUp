# group-statistics Specification

## Purpose

Reiter „Stats“ einer Gruppe (Figma 10): Ausgaben nach Kategorie als Donut mit ganzen Prozent, was jede Person bezahlt hat, und die Kennzahlen „Per person“, „Expenses“ und „Days“. Gerechnet wird nur mit Ausgaben, nicht mit Ausgleichszahlungen.

## Requirements

### Requirement: Spending by category
The "Stats" tab of a group SHALL show a card "Spending by category" with a donut chart that has
one segment per category in the category's colour, "Total" and the sum of all expenses in the
middle, and a legend with each category's name and share in percent, largest first. The
percentages SHALL be whole numbers that add up to exactly 100.

#### Scenario: Categories of Mallorca Trip
- **WHEN** Emanuel opens "Mallorca Trip" and taps "Stats"
- **THEN** the donut shows "Total" €1,248.60 and the legend lists Accommodation 50%, Activities 19%, Transport 17%, Food 9% and Groceries 5%

#### Scenario: Only one category
- **WHEN** all expenses of a group have the category "Food"
- **THEN** the donut is a full ring in the Food colour and the legend shows Food 100%

### Requirement: Paid per person
Below the categories the tab SHALL show a card "Paid per person" with one row per member: avatar,
a bar scaled to the largest amount and the amount that member paid in the group, largest first.
Members who paid nothing SHALL be listed with €0.00. A person who paid but has left the group
SHALL still be listed.

#### Scenario: Payers of Mallorca Trip
- **WHEN** Emanuel opens the Stats of "Mallorca Trip"
- **THEN** the rows are Lisa €620.00, Anna €336.00, You €268.40 and Max €24.20, Lisa with the full bar

### Requirement: Key figures
The tab SHALL show three tiles: "Per person" (the sum of all expenses divided by the number of
members), "Expenses" (the number of expenses) and "Days" (the number of days from the first to
the last expense, both included).

#### Scenario: Key figures of Mallorca Trip
- **WHEN** Emanuel opens the Stats of "Mallorca Trip" with 6 expenses from 12 to 14 June and 4 members
- **THEN** the tiles show Per person €312.15, Expenses 6 and Days 3

### Requirement: Stats without expenses
When a group has no expenses, the tab SHALL show "No expenses yet" with a hint to add one instead
of empty charts. The "Add expense" button SHALL NOT be shown on the "Stats" tab.

#### Scenario: New group
- **WHEN** the user opens the Stats of "Ski Weekend Lech", which has no expenses
- **THEN** the tab shows "No expenses yet" and no chart

#### Scenario: No add button on Stats
- **WHEN** the user switches from "Expenses" to "Stats"
- **THEN** the "Add expense" button is hidden, and it is shown again after switching back
