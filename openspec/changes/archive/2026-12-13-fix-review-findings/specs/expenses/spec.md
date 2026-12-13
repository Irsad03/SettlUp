# Spec Delta

## ADDED Requirements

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
