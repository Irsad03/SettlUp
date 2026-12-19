# groups Specification

## Purpose

Signed-in users see their own groups, create new ones with name, icon and currency, and see
every member with a name, colour and role (admin or member).

## Requirements

### Requirement: Own groups
Your groups SHALL list every group the signed-in user is an active member of, loaded from the
backend, with icon, name, members and the user's balance. A card SHALL show at most four member
avatars and the number of people; the balance SHALL never be covered by the member line. A user
SHALL NOT see groups they are not a member of. Without groups the screen SHALL show "No groups yet"
and a "Create group" button.

#### Scenario: Groups from Figma 02
- **WHEN** Emanuel is a member of "Mallorca Trip", "WG Dornbirn" and "Ski Weekend Lech"
- **THEN** Your groups shows these three cards with "4 people", "3 people" and "5 people"

#### Scenario: Group with six people
- **WHEN** "WG Dornbirn" has six members and Emanuel owes €24.50
- **THEN** the card shows four avatars, "6 people" and "−€24.50 you owe" without overlapping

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

### Requirement: Tell people with the same name apart
When two different people in the user's groups have the same name, the app SHALL show the second
one with a number ("Emanuel 2"), in the order they joined. The signed-in user SHALL keep their own
name, and other members SHALL get a color that is clearly different from the user's own color.

#### Scenario: Two people called Emanuel
- **WHEN** Emanuel is signed in and "Mallorca Trip" also has another member named Emanuel
- **THEN** the other member is shown as "Emanuel 2"

#### Scenario: Different names stay unchanged
- **WHEN** the members are Anna, Lisa and Max
- **THEN** their names are shown without numbers
