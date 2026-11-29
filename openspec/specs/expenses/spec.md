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
