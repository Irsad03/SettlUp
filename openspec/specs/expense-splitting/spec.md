# expense-splitting Specification

## Purpose

Divides an expense between group members. This change covers the default mode "Equal";
Pie and Items follow in add-unequal-splits.

## Requirements

### Requirement: Equal split
The split step SHALL divide the amount equally between all selected members, show the amount per
person and per row, and include all group members by default. Leftover cents SHALL go to the
first members so that the shares add up exactly to the amount. The amount per person at the top
SHALL match the shares in the list; when the shares differ by a cent, it SHALL show the lowest and
highest share as a range.

#### Scenario: Four people (Figma 16)
- **WHEN** "Dinner at Can Paco" over €96.00 is split equally in "Mallorca Trip"
- **THEN** the screen shows "€24.00" per person, "4 people" and €24.00 for You, Anna, Lisa and Max

#### Scenario: Leave someone out
- **WHEN** the user taps Max to leave him out
- **THEN** the split shows "€32.00" per person for 3 people and Max has no share

#### Scenario: Uneven cents
- **WHEN** €100.00 is split between 3 people
- **THEN** the shares are €33.34, €33.33 and €33.33 and the amount per person reads "€33.33–€33.34"

#### Scenario: Nobody selected
- **WHEN** all members are left out
- **THEN** "Save expense" is disabled

### Requirement: Add an item
On the Items tab, the button that saves a new item SHALL only be enabled when the item has a name
and an amount above zero.

#### Scenario: Name without amount
- **WHEN** the user types "Tapas mix" as item name and leaves the amount empty
- **THEN** the save button of the item is disabled and no item is added

#### Scenario: Complete item
- **WHEN** the user types "Tapas mix" and "22.00"
- **THEN** the save button is enabled and tapping it adds "Tapas mix" €22.00 as "not assigned"

### Requirement: Delete an item
The delete control for an item SHALL be shown inside the row of the selected item, not next to the
list of people.

#### Scenario: Delete the selected item
- **WHEN** the user selects "Dessert" €12.00 on the Items tab
- **THEN** the row "Dessert" shows a delete button
- **AND WHEN** the user taps it
- **THEN** "Dessert" is removed and no item is selected

### Requirement: Item selection hint
Above the people, the Items tab SHALL tell the user what to do next: add an item when there is none,
tap an item when none is selected, or assign the selected item. While no item is selected, the people
SHALL look disabled.

#### Scenario: No items yet
- **WHEN** the user opens the Items tab for "Dinner at Can Paco" without items
- **THEN** the hint above the people reads "ADD AN ITEM FIRST" and the people look disabled

#### Scenario: Items but none selected
- **WHEN** "2x Paella" and "Tapas mix" exist and no item is selected
- **THEN** the hint reads "TAP AN ITEM ABOVE"

#### Scenario: Item selected
- **WHEN** the user taps "2x Paella"
- **THEN** the hint reads "ASSIGN "2X PAELLA"" and the people can be tapped

### Requirement: Percentage split (Pie)
The split step SHALL offer a pie chart with one slice per selected member. Dragging a handle between
two slices SHALL move whole percent points between those two members; every slice SHALL keep at
least 1 % and all slices SHALL add up to 100 %. Each member SHALL see their amount and percentage.
Tapping a member SHALL leave them out or include them again and reset the slices to equal parts.

#### Scenario: Shares from Figma 17
- **WHEN** "Dinner at Can Paco" over €96.00 is split with You 30 %, Anna 30 %, Lisa 20 % and Max 20 %
- **THEN** the members show "€28.80 · 30%", "€28.80 · 30%", "€19.20 · 20%" and "€19.20 · 20%"

#### Scenario: Start with equal slices
- **WHEN** the user switches from Equal to Pie with 4 members
- **THEN** each member shows "€24.00 · 25%"

#### Scenario: Leave someone out of the pie
- **WHEN** the user taps Max on the Pie tab
- **THEN** the chart shows 3 slices with 34 %, 33 % and 33 % and "3 people"

### Requirement: Item split
The split step SHALL let the user add items with name and amount, assign each item to one or more
members or to all, and show how much of the total is assigned. Saving SHALL only be possible when
every item is assigned and the items add up to the amount of the expense. Each item SHALL be divided
equally between the members it is assigned to.

#### Scenario: Partly assigned (Figma 18)
- **WHEN** "2x Paella" €38.00 is assigned to You and Anna and "4x Sangria" €24.00 to All, while "Tapas mix" €22.00 and "Dessert" €12.00 are not assigned
- **THEN** the screen shows "€62.00 of €96.00 assigned" and "€34.00 left", "Dessert" is marked "not assigned" and the button reads "Assign all items to save"

#### Scenario: All items assigned
- **WHEN** "Tapas mix" is assigned to Anna and "Dessert" to Max as well
- **THEN** You pay €25.00, Anna €47.00, Lisa €6.00 and Max €18.00 and "Save expense" is enabled

### Requirement: Split summary
After saving a new expense the app SHALL show "Split done!" with the expense, the number of people
sharing it, and who owes the payer how much. "Done" SHALL close the dialog and "Add another expense"
SHALL start a new empty expense in the same group.

#### Scenario: Summary from Figma 19
- **WHEN** the user paid "Dinner at Can Paco" over €96.00 and saves the pie split 30 / 30 / 20 / 20
- **THEN** the summary shows "is now shared by 4 people", "Anna owes you +€28.80", "Lisa owes you +€19.20" and "Max owes you +€19.20"

### Requirement: Split mode in the detail
The expense detail SHALL name the split mode ("Split equally", "Split by shares" or "Split by items"),
show the percentage next to each share for Pie, and list the items with the people they belong to for Items.

#### Scenario: Pie in the detail
- **WHEN** the user opens an expense saved with Pie 30 / 30 / 20 / 20
- **THEN** the detail shows "Split by shares" and "30%" next to You and Anna
