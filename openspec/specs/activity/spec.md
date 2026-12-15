# activity Specification

## Purpose

Tab „Activity“ (Figma 20): gemeinsamer Verlauf aller eigenen Gruppen mit neuen Ausgaben, Zahlungen und Beitritten, nach Tagen gruppiert und nach Art filterbar. Eine Ausgabe antippen öffnet ihre Detailseite.

## Requirements

### Requirement: Activity feed
The "Activity" tab SHALL show everything that happened in all groups the person is an active
member of: expenses that were added, payments that were recorded and members who joined or
created a group. Entries SHALL be grouped by day ("Today", "Yesterday", "12 Jun"), newest first,
and each entry SHALL show the person's avatar, a sentence, the group name and the time.

#### Scenario: New expense from another member
- **WHEN** Anna added "Dinner at Can Paco" (€96.00, split equally between four) in "Mallorca Trip" today at 19:42
- **THEN** Emanuel sees under "Today" the entry "Anna added Dinner at Can Paco" with "Mallorca Trip · 19:42" and "−€24.00 you owe"

#### Scenario: Own expense
- **WHEN** Emanuel added "Groceries Mercadona" (€58.40, split equally between four)
- **THEN** the entry reads "You added Groceries Mercadona" with "+€43.80 you lent"

#### Scenario: Payment to me
- **WHEN** Lisa marked a payment of €64.20 to Emanuel as paid
- **THEN** Emanuel sees "Lisa paid you €64.20" with "+€64.20 received"

#### Scenario: Member joined
- **WHEN** Jonas joined "WG Dornbirn" with an invite code
- **THEN** the entry reads "Jonas joined WG Dornbirn" without an amount

### Requirement: Activity filters
The tab SHALL offer the filter chips "All", "Expenses", "Payments" and "Members". Only entries of
the selected kind SHALL be listed; "All" lists every entry.

#### Scenario: Only payments
- **WHEN** Emanuel taps "Payments"
- **THEN** only payment entries are listed and "Payments" is shown as selected

### Requirement: Open an expense from the activity
Tapping an expense entry SHALL open the detail page of that expense; "Back" SHALL return to the
activity. Entries of expenses that were deleted SHALL no longer be listed.

#### Scenario: Open detail
- **WHEN** Emanuel taps "Anna added Dinner at Can Paco"
- **THEN** the detail page of "Dinner at Can Paco" opens

### Requirement: Empty activity and refresh
Without any entry the tab SHALL show "Nothing happened yet". Pulling the list down SHALL reload
groups, expenses and payments.

#### Scenario: Pull to refresh
- **WHEN** Markus adds an expense on his phone and Emanuel pulls the activity down
- **THEN** the new entry appears under "Today"

### Requirement: Delete a payment from the activity
Tapping a payment in the activity that the person paid, received or recorded SHALL ask
"Delete payment?". Confirming SHALL remove the payment for everyone and update all balances.
Payments between other members SHALL NOT be tappable.

#### Scenario: Delete a wrong payment
- **WHEN** Emanuel taps "Lisa paid you €64.20" in "Mallorca Trip" and confirms "Delete"
- **THEN** the entry disappears and the balances of "Mallorca Trip" no longer count the payment

#### Scenario: Keep the payment
- **WHEN** Emanuel taps "Lisa paid you €64.20" and chooses "Cancel"
- **THEN** the payment stays

#### Scenario: Payment between others
- **WHEN** the activity shows "Max paid Anna €98.40"
- **THEN** Emanuel cannot tap the entry
