# Spec Delta

## REMOVED Requirements

### Requirement: Export a group as PDF
**Reason**: The export was removed from the app.
**Migration**: None.

## MODIFIED Requirements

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
