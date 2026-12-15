# Spec Delta

## ADDED Requirements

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
