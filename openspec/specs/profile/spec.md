# profile Specification

## Purpose

Tab „Profile“ (Figma 22): Avatar, Name, E-Mail und Kennzahlen (Gruppen, Freunde, Mitglied seit), Name und Standardwährung ändern, Ausgaben als CSV exportieren, Version anzeigen und abmelden.

## Requirements

### Requirement: Profile overview
The "Profile" tab SHALL show the person's avatar, name and email and three pills: the number of
groups ("3 groups"), the number of different people they share a group with ("6 friends") and
the year they signed up ("Member since 2026"). It SHALL keep the "Log out" button.

#### Scenario: Profile of Emanuel
- **WHEN** Emanuel, who signed up in 2026 and is in 3 groups with 6 other people, opens "Profile"
- **THEN** he sees "Emanuel Peter", his email, "3 groups", "6 friends" and "Member since 2026"

### Requirement: Change name
Tapping "Name" SHALL open an input with the current name. Saving SHALL store the new name in the
person's profile. An empty name or one longer than 40 characters SHALL be rejected with a message.

#### Scenario: Rename
- **WHEN** Emanuel changes his name to "Emanuel P." and taps "Save"
- **THEN** the profile shows "Emanuel P." and after a reload the other members see "Emanuel P."

#### Scenario: Empty name
- **WHEN** Emanuel clears the name and taps "Save"
- **THEN** "Please enter your name." is shown and the name stays unchanged

### Requirement: Default currency
"Default currency" SHALL offer EUR, CHF, USD and GBP. The choice SHALL be saved in the profile and
SHALL be preselected when creating a new group.

#### Scenario: CHF as default
- **WHEN** Emanuel picks "CHF" as default currency and then opens "New group"
- **THEN** the currency of the new group is preset to CHF

### Requirement: Export expenses
"Export expenses" SHALL open the system share sheet with a CSV of all expenses of the person's
groups (date, group, title, category, paid by, amount, currency, own share), newest first.

#### Scenario: Export
- **WHEN** Emanuel taps "Export expenses"
- **THEN** the share sheet opens with a CSV whose first line is the column header

### Requirement: About
"About SettlUp" SHALL show the app version from the app configuration.

#### Scenario: Version
- **WHEN** Emanuel opens Profile
- **THEN** the row "About SettlUp" shows "Version 1.0.0"
