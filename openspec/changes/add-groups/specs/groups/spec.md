# Spec Delta

## ADDED Requirements

### Requirement: Own groups
Your groups SHALL list every group the signed-in user is an active member of, loaded from the
backend, with icon, name, members and the user's balance. A user SHALL NOT see groups they are
not a member of. Without groups the screen SHALL show "No groups yet" and a "Create group" button.

#### Scenario: Groups from Figma 02
- **WHEN** Emanuel is a member of "Mallorca Trip", "WG Dornbirn" and "Ski Weekend Lech"
- **THEN** Your groups shows these three cards with "4 people", "3 people" and "5 people"

#### Scenario: No groups yet
- **WHEN** a new user signs in for the first time
- **THEN** "No groups yet" and "Create group" are shown

### Requirement: Create a group
"+ New group" SHALL open New group with group name, six icons, the default currency and the member
list. "Create group" SHALL only be enabled when the name is not empty (at most 40 characters).
Creating SHALL save the group with the user as admin and open the new group.

#### Scenario: Create Mallorca Trip (Figma 03)
- **WHEN** Emanuel enters "Mallorca Trip", keeps the sun icon and "EUR · Euro (€)" and taps "Create group"
- **THEN** the group screen of "Mallorca Trip" opens with "Total spent €0.00"
- **AND WHEN** Emanuel goes back
- **THEN** Your groups shows "Mallorca Trip" with "1 person" and "€0.00"

#### Scenario: Name is missing
- **WHEN** the group name is empty
- **THEN** "Create group" is disabled

#### Scenario: Members while creating
- **WHEN** New group is open
- **THEN** the member list shows "You" with "Admin" and "1 person"

### Requirement: Change currency and icon
New group SHALL let the user choose one of the icons sun, home, mountain, people, ticket and car and
one of the currencies EUR, CHF, USD and GBP. The preview next to the name SHALL show the chosen icon.

#### Scenario: Pick the home icon and CHF
- **WHEN** the user taps the home icon and changes the currency to "CHF · Swiss franc"
- **THEN** the preview shows the home icon and the new group uses CHF

### Requirement: Invites come later
"Join with code" and "Invite people" SHALL be visible and explain that invites follow in a later update.

#### Scenario: Tap Invite people
- **WHEN** the user taps "Invite people" on New group
- **THEN** a note says invites come with the next update
