# expenses Specification

## Purpose

Lets group members record shared expenses, see them listed by day, open their details, and
correct or remove them. All totals and balances follow the changes immediately.

## Requirements

### Requirement: Expense list by day
The group screen SHALL list the group's expenses under the tab "Expenses", newest first and
grouped by day with the headings "Today", "Yesterday" or the date (e.g. "12 Jun"). Each row SHALL
show the title, who paid, the amount and what the expense means for the current user.

#### Scenario: Rows from Figma 06
- **WHEN** the user opens "Mallorca Trip"
- **THEN** the row "Dinner at Can Paco" shows "Anna paid", "€96.00" and "you owe €24.00" in red
- **AND** the row "Groceries Mercadona" shows "You paid", "€58.40" and "you lent €43.80" in green

#### Scenario: Day headings
- **WHEN** today is 14 Jun 2026 and the expenses are from 14, 13 and 12 Jun
- **THEN** they appear under "Today", "Yesterday" and "12 Jun"

### Requirement: Add an expense
The app SHALL let the user enter an amount with a number pad, a title and the payer, suggest a
category from the title, and continue to the split only when the amount is above zero and the
title is not empty. The new expense SHALL be dated today.

#### Scenario: Enter Dinner at Can Paco
- **WHEN** the user types 9, 6 on the number pad and the title "Dinner at Can Paco"
- **THEN** the amount reads "€96.00", the category "Food" is suggested and the button reads "Next: split €96.00"

#### Scenario: No amount yet
- **WHEN** the amount is €0.00
- **THEN** the button "Next" is disabled

#### Scenario: Saved expense updates the group
- **WHEN** the user saves "Pizza night" over €42.00, paid by the user and split equally between 4 people in "Mallorca Trip"
- **THEN** the list shows "Pizza night" with "you lent €31.50", "Total spent" reads "€1,290.60" and "Your balance" reads "+€95.70"

### Requirement: Category suggestion
The app SHALL suggest one of Food, Groceries, Transport, Accommodation, Activities, Household or
Other from words in the title, and the user SHALL be able to change it by tapping the category.

#### Scenario: Titles from Figma 06
- **WHEN** the titles are "Dinner at Can Paco", "Groceries Mercadona", "Boat tour Dragonera", "Rental car" and "Airbnb Palma"
- **THEN** the suggestions are Food, Groceries, Activities, Transport and Accommodation

#### Scenario: Unknown title
- **WHEN** the title is "Sunscreen"
- **THEN** the suggestion is Other

### Requirement: Expense detail
Tapping an expense SHALL open its detail with title, amount, date and category, who paid, the
split mode and each person's share.

#### Scenario: Detail from Figma 07
- **WHEN** the user taps "Dinner at Can Paco"
- **THEN** the detail shows "€96.00", "Paid by" "Anna", "Split equally" and €24.00 for You, Anna, Lisa and Max

### Requirement: Edit and delete an expense
The detail SHALL offer editing with the same two steps as adding, prefilled with the current
values, and deleting after a confirmation.

#### Scenario: Change the amount
- **WHEN** the user edits "Dinner at Can Paco" from €96.00 to €100.00 and saves
- **THEN** the detail shows "€100.00" and each of the 4 people pays "€25.00"

#### Scenario: Delete
- **WHEN** the user deletes "Dinner at Can Paco" and confirms
- **THEN** the expense disappears from the list and "Total spent" reads "€1,152.60"

### Requirement: Expenses are stored
Every saved expense SHALL be stored on the server with its title, amount, payer, category, date,
split mode and each person's share, and SHALL still be there after the app is closed and opened
again. Edits and deletions SHALL be stored the same way.

#### Scenario: Expense survives a restart
- **WHEN** the user saves "Dinner at Can Paco" over €96.00, paid by Anna, split equally between You, Anna, Lisa and Max in "Mallorca Trip", and then closes and reopens the app
- **THEN** "Mallorca Trip" still lists "Dinner at Can Paco" with "Anna paid", "€96.00" and "you owe €24.00"

#### Scenario: Pie split is kept
- **WHEN** the user saves "Airbnb Palma" over €620.00 with the pie split 40 % Lisa, 20 % You, 20 % Anna, 20 % Max and reopens the expense
- **THEN** the detail shows €248.00 for Lisa and €124.00 for You, Anna and Max

#### Scenario: Edit survives a restart
- **WHEN** the user edits "Dinner at Can Paco" from €96.00 to €100.00, saves and restarts the app
- **THEN** the detail shows "€100.00" and €25.00 for each of the 4 people

#### Scenario: Delete survives a restart
- **WHEN** the user deletes "Dinner at Can Paco", confirms and restarts the app
- **THEN** "Dinner at Can Paco" is no longer in the list of "Mallorca Trip"

### Requirement: Group members share expenses
All active members of a group SHALL see the same expenses of that group. An expense saved, edited
or deleted by one member SHALL appear for the other members when they open the app or reload the
group list or group.

#### Scenario: Lisa sees Anna's expense
- **WHEN** Anna saves "Boat tour Dragonera" over €240.00 in "Mallorca Trip" and Lisa then pulls down to reload "Mallorca Trip" on her phone
- **THEN** Lisa's list shows "Boat tour Dragonera" with "Anna paid" and "you owe €60.00"

#### Scenario: Balances follow shared expenses
- **WHEN** Lisa reloads after Anna saved "Boat tour Dragonera" over €240.00 split equally between 4 people
- **THEN** Lisa's balance for "Mallorca Trip" is €60.00 lower than before

### Requirement: Only members can access expenses
Only active members of a group SHALL be able to read, add, edit or delete its expenses. The payer
and every person with a share SHALL be members of the group, and the shares SHALL add up exactly
to the amount; otherwise the server SHALL reject the expense.

#### Scenario: Outsider sees nothing
- **WHEN** a signed-in user who is not a member of "Mallorca Trip" loads expenses
- **THEN** no expense of "Mallorca Trip" is returned

#### Scenario: Shares must match the amount
- **WHEN** an expense over €96.00 arrives at the server with shares adding up to €95.00
- **THEN** the server rejects it and nothing is stored

### Requirement: Saving can fail safely
While an expense is being saved or deleted, the save or delete button SHALL be disabled and show
that it is working. If saving fails, the screen SHALL stay open with all entered values and show
a message, so the user can try again. If deleting fails, the expense SHALL stay and the detail
SHALL show a message together with the delete button.

#### Scenario: No connection while saving
- **WHEN** the phone has no internet and the user taps "Save expense" for "Dinner at Can Paco" over €96.00
- **THEN** the split screen stays open with €96.00 and the chosen split, and shows "No connection to the server. Check your internet."

#### Scenario: No connection while deleting
- **WHEN** the phone has no internet and the user deletes "Dinner at Can Paco" and confirms
- **THEN** the detail of "Dinner at Can Paco" stays open with "€96.00" and shows "No connection to the server. Check your internet." above "Delete expense"

#### Scenario: Button disabled while saving
- **WHEN** the user taps "Save expense" and the server has not answered yet
- **THEN** the button cannot be tapped a second time, so the expense is stored only once

### Requirement: Expense title length
The title field in Add expense SHALL accept at most 60 characters.

#### Scenario: Long title
- **WHEN** the user types a title with 70 characters in Add expense for "Mallorca Trip"
- **THEN** only the first 60 characters are kept and "Next: split" stays enabled once an amount is entered

### Requirement: No receipt scan
Add expense SHALL NOT offer scanning a receipt, because SettlUp does not support it.

#### Scenario: Add expense screen
- **WHEN** the user opens Add expense in "Mallorca Trip"
- **THEN** the screen shows the amount, the number pad, the title, the category and the payer, but no "Scan receipt" card

### Requirement: Expenses with former members
The expense detail SHALL show the shares of everyone who took part, including people who are no
longer in the group. While the payer or a person with a share is not in the group, the app SHALL
NOT offer editing or deleting the expense and SHALL say who left, so that settled balances stay
settled.

#### Scenario: Former member keeps the share
- **WHEN** Max left the group and a member opens "Dinner at Can Paco" (€96.00, split between 4 people)
- **THEN** the detail still shows Max with €24.00 and the four shares add up to €96.00

#### Scenario: Expense is locked
- **WHEN** Max left the group and a member opens "Dinner at Can Paco"
- **THEN** editing and deleting are not offered and the note "Max left the group." with the reason is shown
