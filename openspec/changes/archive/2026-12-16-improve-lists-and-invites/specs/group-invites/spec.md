# Spec Delta

## MODIFIED Requirements

### Requirement: New group points to inviting
The card "Invite people" on New group SHALL create the group like "Create group" and then open
"Invite people" for the new group, so people can be invited right away. Without a group name the
card SHALL be disabled.

#### Scenario: Tap Invite people on New group
- **WHEN** the user types "Christmas Market" and taps "Invite people" while creating a group
- **THEN** the group "Christmas Market" is created and "Invite people" opens with its join code

#### Scenario: No name yet
- **WHEN** the group name is empty
- **THEN** the card "Invite people" cannot be tapped
