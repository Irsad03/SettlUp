# Spec Delta

## MODIFIED Requirements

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
