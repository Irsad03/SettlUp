## ADDED Requirements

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
