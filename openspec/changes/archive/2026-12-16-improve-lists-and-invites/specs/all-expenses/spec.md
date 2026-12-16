# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Expenses by group
Above the list the tab SHALL offer the switch "By day" and "By group"; "By day" SHALL be selected
when the tab opens. "By group" SHALL show one header per group with its icon, name and number of
expenses, in the order of "Your groups". All groups SHALL start closed. Tapping a header SHALL open
the group and list its expenses, newest first; tapping it again SHALL close it. The group filter
and the tiles SHALL keep working in both views.

#### Scenario: Open a group
- **WHEN** the user selects "By group" and taps "Mallorca Trip"
- **THEN** the expenses of "Mallorca Trip" are listed below its header, newest first, and the other groups stay closed
