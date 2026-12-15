# Spec Delta

## ADDED Requirements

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
