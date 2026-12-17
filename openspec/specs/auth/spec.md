# auth Specification

## Purpose

Sign up, sign in and sign out with Supabase Auth, one profile row per account, and a session that survives an app restart.

## Requirements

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

### Requirement: Sign up
The Sign up screen SHALL ask for name, email and password. "Create account" SHALL only be enabled
when the name is not empty, the email contains "@" and the password has at least 6 characters.
A new account SHALL store the name in the user's profile and sign the user in.
If the project requires an email confirmation, the app SHALL say so and open Sign in.

#### Scenario: Create account
- **WHEN** Emanuel enters "Emanuel", "emanuel@example.com" and "secret12" and taps "Create account"
- **THEN** the account is created and "Hi, Emanuel" is shown on Your groups

#### Scenario: Password too short
- **WHEN** the password is "123"
- **THEN** "Create account" is disabled and "At least 6 characters" is shown

### Requirement: Sign in
The Sign in screen SHALL sign in with email and password. Wrong data SHALL show
"Email or password is wrong" and keep the entered email.

#### Scenario: Sign in
- **WHEN** Emanuel signs in with "emanuel@example.com" and "secret12"
- **THEN** Your groups is shown with "Hi, Emanuel"

#### Scenario: Wrong password
- **WHEN** the password does not match
- **THEN** "Email or password is wrong" is shown and the user stays on Sign in

### Requirement: Stay signed in
The app SHALL keep the session on the device and open directly on Your groups on the next start
until the user logs out.

#### Scenario: Restart the app
- **WHEN** Emanuel is signed in and restarts the app
- **THEN** Your groups is shown without the Welcome screen

### Requirement: Log out
The Profile tab SHALL show the signed-in name and email and a "Log out" button. Logging out SHALL
end the session and show the Welcome screen.

#### Scenario: Log out
- **WHEN** Emanuel taps "Log out" on Profile
- **THEN** the Welcome screen is shown
