# Spec Delta

## MODIFIED Requirements

### Requirement: Welcome screen
When nobody is signed in, the app SHALL open on the Welcome screen with the SettlUp app icon as logo
and the buttons "Get started" and "I already have an account". "Get started" SHALL open Sign up,
"I already have an account" SHALL open Sign in.

#### Scenario: First start (Figma 01)
- **WHEN** the app starts and nobody is signed in
- **THEN** the SettlUp logo, "SettlUp", "Split group expenses." and the sheet "Welcome" with "Get started" and "I already have an account" are shown

#### Scenario: Open sign in
- **WHEN** the user taps "I already have an account"
- **THEN** the Sign in screen with email and password is shown
