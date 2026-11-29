# app-shell Specification

## Purpose

Provides the navigation frame of SettlUp: the four main tabs, moving into a group and back,
the Add expense modal, and a consistent way to show money amounts across all screens.

## Requirements

### Requirement: Tab navigation
The app SHALL show a tab bar with the tabs Groups, Activity, All expenses and Profile, open on
Groups, and highlight the active tab.

#### Scenario: App opens on Groups
- **WHEN** the user starts the app
- **THEN** the Groups tab is active and "Your groups" is shown

#### Scenario: Switch to Profile
- **WHEN** the user taps "Profile" in the tab bar
- **THEN** the Profile screen is shown and the Profile tab is highlighted

### Requirement: Group navigation
The app SHALL open a group's screen when the user taps its card, keep the tab bar visible there,
and return to the group list with the back button.

#### Scenario: Open Mallorca Trip
- **WHEN** the user taps the card "Mallorca Trip"
- **THEN** the group screen shows "Mallorca Trip" with "Total spent €1,248.60" and the tab bar stays visible

#### Scenario: Back to the list
- **WHEN** the user taps the back button on the group screen
- **THEN** the group list is shown again

### Requirement: Add expense button
The group screen SHALL show a floating "Add expense" button that opens Add expense as a full
screen modal without tab bar. Closing the modal SHALL return to the group screen.

#### Scenario: Open and close Add expense
- **WHEN** the user taps "Add expense" on "Mallorca Trip"
- **THEN** the Add expense modal opens for "Mallorca Trip" without tab bar
- **AND WHEN** the user taps the close button
- **THEN** the group screen of "Mallorca Trip" is shown again

### Requirement: Group balances on the start screen
The Groups screen SHALL show the user's balance per group and in total, and how much the user
gets back and owes over all groups.

#### Scenario: Balances from Figma 02
- **WHEN** the user is in Mallorca Trip (+64.20), WG Dornbirn (-12.50) and Ski Weekend Lech (0.00)
- **THEN** the total balance is "+€51.70", with "You get €64.20" and "You owe €12.50"

### Requirement: Amount display
The app SHALL show money with currency symbol, two decimals and thousands separators. Balances
SHALL carry a sign and be green when positive, red when negative and grey when zero.

#### Scenario: Positive balance
- **WHEN** a balance of 64.20 EUR is shown
- **THEN** it reads "+€64.20" in green with the label "you get back"

#### Scenario: Negative balance
- **WHEN** a balance of -12.50 EUR is shown
- **THEN** it reads "−€12.50" in red with the label "you owe"

#### Scenario: Settled balance
- **WHEN** a balance of 0.00 EUR is shown
- **THEN** it reads "€0.00" in grey with the label "settled up"
