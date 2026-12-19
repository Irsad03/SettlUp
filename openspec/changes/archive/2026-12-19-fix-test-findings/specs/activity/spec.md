## ADDED Requirements

### Requirement: Payments with former members stay
A payment whose payer or receiver is no longer in the group SHALL NOT be deletable from the
activity. Tapping it SHALL show "Payment can't be deleted" and who left, so that settled balances
stay settled.

#### Scenario: Payment with a former member
- **WHEN** Lisa left "Mallorca Trip" and Emanuel taps "Lisa paid you €64.20"
- **THEN** "Payment can't be deleted" is shown with "Lisa left Mallorca Trip." and the payment stays
