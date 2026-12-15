# Spec Delta

## ADDED Requirements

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
