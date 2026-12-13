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
