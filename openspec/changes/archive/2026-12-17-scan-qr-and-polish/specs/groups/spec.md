# Spec Delta

## MODIFIED Requirements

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
