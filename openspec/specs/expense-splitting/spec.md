# expense-splitting Specification

## Purpose

Divides an expense between group members. This change covers the default mode "Equal";
Pie and Items follow in add-unequal-splits.

## Requirements

### Requirement: Equal split
The split step SHALL divide the amount equally between all selected members, show the amount per
person and per row, and include all group members by default. Leftover cents SHALL go to the
first members so that the shares add up exactly to the amount.

#### Scenario: Four people (Figma 16)
- **WHEN** "Dinner at Can Paco" over €96.00 is split equally in "Mallorca Trip"
- **THEN** the screen shows "€24.00" per person, "4 people" and €24.00 for You, Anna, Lisa and Max

#### Scenario: Leave someone out
- **WHEN** the user taps Max to leave him out
- **THEN** the split shows "€32.00" per person for 3 people and Max has no share

#### Scenario: Uneven cents
- **WHEN** €100.00 is split between 3 people
- **THEN** the shares are €33.34, €33.33 and €33.33

#### Scenario: Nobody selected
- **WHEN** all members are left out
- **THEN** "Save expense" is disabled
