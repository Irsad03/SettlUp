# all-expenses Specification

## Purpose

Users see the expenses of all their groups in one list, filter it by group and see the total,
their own share and the number of expenses.

## Requirements

### Requirement: Expenses of all groups
The "All expenses" tab SHALL list the expenses of all groups the user belongs to, newest first,
grouped by day with the headings "Today", "Yesterday" or a date such as "12 Jun". Each row SHALL
show the category icon, the title, the group name and who paid ("Mallorca Trip · Anna paid"),
the amount in the group's currency and what it means for the user ("you owe €24.00",
"you lent €43.80", "only you" when the user paid and carries the whole amount, or "not involved").

#### Scenario: Expenses from two groups
- **WHEN** Emanuel is in "Mallorca Trip" and "WG Dornbirn" and opens "All expenses"
- **THEN** the list shows the expenses of both groups together, newest day first, for example "Cleaning supplies" with "WG Dornbirn · Jonas paid" and "Dinner at Can Paco" with "Mallorca Trip · Anna paid"

#### Scenario: Alone in a group
- **WHEN** Emanuel is the only member of "Road Trip" and adds "Fuel" for €60.00
- **THEN** the row shows "€60.00" and "only you" instead of "not involved"

#### Scenario: No expenses yet
- **WHEN** none of the user's groups has an expense
- **THEN** the tab shows "No expenses yet" with a hint to add one inside a group instead of an empty list

### Requirement: Filter by group
Above the list the tab SHALL show the chips "All" and one chip per group, in the order of
"Your groups". "All" SHALL be selected when the tab opens. Selecting a group chip SHALL show only
the expenses of that group; selecting "All" SHALL show all expenses again.

#### Scenario: Only Mallorca Trip
- **WHEN** the user taps the chip "Mallorca Trip"
- **THEN** only expenses of "Mallorca Trip" are listed and the chip is highlighted

#### Scenario: Selected group is gone
- **WHEN** the chip "WG Dornbirn" is selected and the user leaves that group
- **THEN** the filter switches back to "All"

### Requirement: Totals
Between the chips and the list the tab SHALL show three tiles for the current filter: "Total"
(sum of the amounts), "Your share" (sum of the user's own shares) and "Expenses" (number of
expenses). When the filtered expenses use more than one currency, "Total" and "Your share" SHALL
show one line per currency instead of adding different currencies.

#### Scenario: Totals of Mallorca Trip
- **WHEN** the filter is "Mallorca Trip" with the expenses €96.00 (your share €24.00) and €58.40 (your share €14.60)
- **THEN** the tiles show Total €154.40, Your share €38.60 and Expenses 2

#### Scenario: Two currencies
- **WHEN** the filter is "All" and the groups use EUR and CHF
- **THEN** "Total" shows one line in € and one in CHF, and "Expenses" counts the expenses of both groups

### Requirement: Open an expense
Tapping a row SHALL open the expense detail (Figma 07). "Back" SHALL return to "All expenses"
with the same filter. Pulling the list down SHALL reload the groups and their expenses.

#### Scenario: Open and go back
- **WHEN** the user taps "Dinner at Can Paco" in "All expenses" and then "Back"
- **THEN** the detail of "Dinner at Can Paco" opens and "Back" returns to "All expenses"

#### Scenario: Deleted from the detail
- **WHEN** the user deletes the expense in its detail
- **THEN** the app returns to "All expenses" and the expense is no longer listed

### Requirement: Expenses by group
Above the list the tab SHALL offer the switch "By day" and "By group"; "By day" SHALL be selected
when the tab opens. "By group" SHALL show one header per group with its icon, name and number of
expenses, in the order of "Your groups". All groups SHALL start closed. Tapping a header SHALL open
the group and list its expenses, newest first; tapping it again SHALL close it. The group filter
and the tiles SHALL keep working in both views.

#### Scenario: Open a group
- **WHEN** the user selects "By group" and taps "Mallorca Trip"
- **THEN** the expenses of "Mallorca Trip" are listed below its header, newest first, and the other groups stay closed
