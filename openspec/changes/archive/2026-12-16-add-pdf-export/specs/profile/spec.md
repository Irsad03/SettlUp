# Spec Delta

## MODIFIED Requirements

### Requirement: Export expenses
"Export expenses" SHALL create a PDF report of all groups of the person and open the system share
sheet with the PDF file. For each group the report SHALL show the name, the period, the total and
the number of expenses, a table of the expenses (date, title, category, paid by, amount, own share,
newest first), the balance of every member and the suggested payments. Without any expense the app
SHALL say "No expenses to export" instead.

#### Scenario: Export
- **WHEN** Emanuel taps "Export expenses"
- **THEN** the share sheet opens with the PDF "SettlUp expenses", which contains "Mallorca Trip" with its expenses, balances and payments

#### Scenario: Nothing to export
- **WHEN** none of Emanuel's groups has an expense and he taps "Export expenses"
- **THEN** a note says "No expenses to export" and no share sheet opens
