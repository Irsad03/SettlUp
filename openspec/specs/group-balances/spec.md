# group-balances Specification

## Purpose

Group members see who owes whom, settle debts with as few payments as possible, record
payments as paid and see when the whole group is settled.

## Requirements

### Requirement: Balances per member
The "Balances" tab of a group SHALL list every active member with their balance in the group's
currency and a bar: green to the right for money they get back, red to the left for money they
owe, scaled to the largest amount. Balances SHALL include all expenses and all recorded
payments of the group.

#### Scenario: Balances of Mallorca Trip
- **WHEN** Emanuel opens "Mallorca Trip" and taps "Balances"
- **THEN** the list shows Anna +€120.35, You +€64.20, Lisa −€86.15 and Max −€98.40, Anna with the longest green bar and Max with the longest red bar

#### Scenario: Payments count in the balances
- **WHEN** a group has a recorded payment "Max paid Anna €98.40"
- **THEN** Max's balance and Anna's balance include it, on Balances, in the group header and on "Your groups"

### Requirement: Settle up suggestions
Below the balances the tab SHALL show "Settle up" with the number of payments and one card per
suggested payment ("Max pays Anna €98.40"). The current user SHALL be called "you". When no
member owes anything, the tab SHALL show "All square!" instead of payments.

#### Scenario: Three payments for Mallorca Trip
- **WHEN** the balances are Anna +€120.35, You +€64.20, Lisa −€86.15, Max −€98.40
- **THEN** "Settle up · 3 payments" shows "Max pays Anna €98.40", "Lisa pays you €64.20" and "Lisa pays Anna €21.95"

#### Scenario: Nothing to settle
- **WHEN** every balance of the group is €0.00
- **THEN** the tab shows "All square!" and no payment cards

### Requirement: Mark as paid
Only the member who pays and the member who receives SHALL see "Mark as paid" on a suggested
payment; other members SHALL see the payment without the button. Tapping it SHALL store the
payment for the group, so every member sees the new balances. The server SHALL refuse a payment
recorded by someone who is neither payer nor receiver, an amount of zero or less, and members
who are not active in the group.

#### Scenario: Lisa marks her payment to Emanuel
- **WHEN** Lisa taps "Mark as paid" on "Lisa pays Emanuel €64.20"
- **THEN** Lisa's balance becomes −€21.95, Emanuel's becomes €0.00 and "Settle up · 2 payments" remains

#### Scenario: Only payer and receiver see the button
- **WHEN** Emanuel looks at "Max pays Anna €98.40"
- **THEN** the card shows the payment but no "Mark as paid"

#### Scenario: Other members see the payment
- **WHEN** Max has marked "Max pays Anna €98.40" as paid and Anna pulls down on Balances
- **THEN** Max's balance is €0.00 and the payment is gone from Settle up

#### Scenario: No connection while marking
- **WHEN** the phone has no internet and the user taps "Mark as paid"
- **THEN** the balances stay the same and the screen shows "No connection to the server. Check your internet."

### Requirement: Undo a payment
After "Mark as paid" a note "Payment recorded" with "Undo" SHALL be shown for 5 seconds. "Undo"
SHALL remove the payment again. Only the member who recorded it SHALL be able to undo it, and
only within 5 minutes.

#### Scenario: Undo right after marking
- **WHEN** Lisa taps "Mark as paid" on "Lisa pays Emanuel €64.20" and then "Undo"
- **THEN** the balances are Anna +€120.35, You +€64.20, Lisa −€86.15, Max −€98.40 again and "3 payments" are shown

#### Scenario: Undo the last payment on All square
- **WHEN** Lisa's payment opens "All square!" and she taps "Undo" within 5 seconds
- **THEN** the payment is removed, the screen closes and the group shows "1 payment" with "Lisa pays Anna €21.95" again

### Requirement: All square
When a recorded payment brings every balance of the group to €0.00, "All square!" SHALL open
with "<group> is settled. Nobody owes anybody anything.", every member's avatar with a check
mark, the number of payments, the total settled and the number of days from the first expense
to today, both days included (as in the Stats tab). "Share with the group" SHALL open the share
menu and "Back to group" SHALL close the screen.

#### Scenario: Last payment of Mallorca Trip
- **WHEN** the group has the payments "Max pays Anna €98.40" and "Lisa pays you €64.20" recorded and Lisa marks "Lisa pays Anna €21.95" as paid, the first expense being 6 days ago
- **THEN** "All square!" opens with "Mallorca Trip is settled.", "3 payments", "€184.55 settled" and "7 days"

#### Scenario: Share the result
- **WHEN** the user taps "Share with the group" on All square
- **THEN** the share menu opens with "Mallorca Trip is settled on SettlUp: 3 payments, €184.55. Nobody owes anybody anything."
