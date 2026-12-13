# balances-settlement Specification

## Purpose

Computes the balance of every member of a group and suggests the smallest practical set of
payments that settles all debts, using whole cents so that nothing is lost to rounding.

## Requirements

### Requirement: Equal split with cent rounding
The system SHALL split an amount equally in whole cents so that the shares add up exactly
to the amount. Leftover cents SHALL go to the first members in list order.

#### Scenario: Dinner split by four
- **WHEN** "Dinner at Can Paco" for 96.00 EUR is split equally between You, Anna, Lisa and Max
- **THEN** each share is 24.00 EUR

#### Scenario: Ten euros split by three
- **WHEN** 10.00 EUR is split equally between three members
- **THEN** the shares are 3.34, 3.33 and 3.33 EUR and add up to 10.00 EUR

### Requirement: Percentage split
The system SHALL split an amount by percentages that add up to 100 so that the shares add
up exactly to the amount. Leftover cents SHALL go to the first members in list order.

#### Scenario: Thirty percent of the dinner
- **WHEN** 96.00 EUR is split with 30 % for You and 70 % for the others
- **THEN** the share of You is 28.80 EUR and all shares add up to 96.00 EUR

#### Scenario: Percentages do not add up
- **WHEN** the percentages add up to 90
- **THEN** the split is rejected

### Requirement: Member balance
The system SHALL compute each member's balance as the amount they paid minus their shares,
plus settlements they paid, minus settlements they received. All balances of a group SHALL
add up to zero.

#### Scenario: Balances of Mallorca Trip
- **WHEN** the expenses of "Mallorca Trip" are evaluated
- **THEN** the balances are Anna +120.35, You +64.20, Lisa -86.15, Max -98.40

### Requirement: Minimal settle-up payments
The system SHALL suggest payments that bring every balance to zero by repeatedly matching
the largest debtor with the largest creditor. A group of n members SHALL need at most n-1
payments.

#### Scenario: Three payments settle the trip
- **WHEN** the balances are Anna +120.35, You +64.20, Lisa -86.15, Max -98.40
- **THEN** the suggested payments are Max pays Anna 98.40, Lisa pays You 64.20, Lisa pays Anna 21.95

#### Scenario: Group is settled
- **WHEN** every balance is zero
- **THEN** no payment is suggested and the group shows "All square!"

### Requirement: Mark as paid
The system SHALL record a suggested payment as a settlement when a member taps
"Mark as paid" and SHALL recompute balances and suggestions.

#### Scenario: Max pays Anna
- **WHEN** a member marks "Max pays Anna 98.40" as paid
- **THEN** Max's balance becomes 0.00 and two payments remain
