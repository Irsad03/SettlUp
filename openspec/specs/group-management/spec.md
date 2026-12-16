# group-management Specification

## Purpose

Admins and members manage a group after creating it: edit name, icon and currency, remove members, leave or delete the group. Balances must be settled first (change add-group-management).

## Requirements

### Requirement: Open group settings
The group header SHALL show a settings button that opens "Group settings" with the group's name,
icon, currency, member list, "Invite people", "Leave group" and, for admins, "Delete group".

#### Scenario: Open settings
- **WHEN** a member of "Mallorca Trip" taps the settings button in the group header
- **THEN** "Group settings" opens and lists all active members with their balance

### Requirement: Edit name, icon and currency
An admin SHALL be able to change the group's name (1 to 40 characters) and icon. The currency SHALL
only be changeable while the group has no expenses. Members who are not admin SHALL see these
values but not change them, together with the note "Only the admin can change the name, icon and
currency."

#### Scenario: Rename the group
- **WHEN** the admin changes the name to "Mallorca 2027" and saves
- **THEN** the group list and the group header show "Mallorca 2027" for every member

#### Scenario: Currency locked
- **WHEN** the admin opens the settings of a group that has expenses
- **THEN** the currency cannot be changed and "Currency can't change once expenses exist" is shown

#### Scenario: Member without admin role
- **WHEN** a member who is not admin opens the settings
- **THEN** name, icon and currency are shown without the option to change them and the note "Only the admin can change the name, icon and currency." is shown

### Requirement: Remove a member
An admin SHALL be able to remove another member after a confirmation, but only when that member's
balance is zero. Otherwise the app SHALL show "Settle up first". A removed member SHALL no longer
see the group, and their name SHALL stay visible in past expenses.

#### Scenario: Remove a settled member
- **WHEN** the admin removes Lisa, whose balance is €0.00, and confirms
- **THEN** Lisa disappears from the member list and her old expenses still show "Lisa"

#### Scenario: Member with open balance
- **WHEN** the admin looks at Max, who still owes €12.00
- **THEN** removing Max is not possible and "Settle up first" is shown

### Requirement: Leave a group
Every member SHALL be able to leave a group after a confirmation when their own balance is zero.
If the last admin leaves, the longest-standing remaining member SHALL become admin. If the last
member leaves, the group SHALL be deleted. A person who left SHALL be able to join again with the
group's code.

#### Scenario: Leave with zero balance
- **WHEN** Markus, whose balance is €0.00, taps "Leave group" and confirms
- **THEN** the app returns to the group list and the group is no longer listed

#### Scenario: Leave with open balance
- **WHEN** a member who is owed €20.00 opens the settings
- **THEN** "Leave group" is not possible and "Settle up first" is shown

#### Scenario: Last admin leaves
- **WHEN** the only admin leaves a group with two other members
- **THEN** the member who joined first becomes admin

### Requirement: Delete a group
An admin SHALL be able to delete the group after a confirmation that says all expenses and payments
are deleted for everyone. The group SHALL then disappear for all members.

#### Scenario: Delete a test group
- **WHEN** the admin taps "Delete group" in "Test" and confirms
- **THEN** the app returns to the group list and no member sees "Test" anymore

### Requirement: Only allowed changes are stored
The server SHALL reject changing, removing or deleting by people who are not admin, removing or
leaving with an open balance and changing the currency of a group with expenses, even if the app is
bypassed.

#### Scenario: Request without admin role
- **WHEN** a member who is not admin calls the delete function directly
- **THEN** the server rejects the request and the group stays unchanged
