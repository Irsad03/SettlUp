# group-invites Specification

## Purpose

Members can invite other people into a group with a short join code, and people with that code can
join the group themselves, so expenses can be shared between several accounts.

## Requirements

### Requirement: Every group has a join code
Every group SHALL have a join code of 8 characters made of capital letters and digits without
easily confused characters (no 0, O, 1, I). The code SHALL be shown in two blocks of four, e.g.
"7K4P – 2MXQ", SHALL be valid for 7 days and SHALL only be visible to active members of the group.
When a code has expired, opening Invite people SHALL create a new one.

#### Scenario: Open Invite people
- **WHEN** Emanuel, a member of "Mallorca Trip", taps "⋯" in the group and the code is "7K4P2MXQ"
- **THEN** Invite people opens with the subtitle "Mallorca Trip", a QR code, the join code "7K4P – 2MXQ" and "Valid for 7 days"

#### Scenario: Expired code is renewed
- **WHEN** the code of "Mallorca Trip" was created 8 days ago and a member opens Invite people
- **THEN** a new code is shown with "Valid for 7 days", and the old code no longer works

#### Scenario: Outsider cannot read the code
- **WHEN** a signed-in user who is not a member of "Mallorca Trip" asks the server for its code
- **THEN** the server refuses and no code is returned

### Requirement: Share, copy and reset the code
Members SHALL be able to share the code through the phone's share menu and copy it. The admin of
the group SHALL be able to reset the code; after a reset only the new code SHALL work. Members who
are not admin SHALL NOT see "Reset code".

#### Scenario: Share code
- **WHEN** a member taps "Share code" on Invite people for "Mallorca Trip"
- **THEN** the share menu opens with the text "Join "Mallorca Trip" on SettlUp with the code 7K4P-2MXQ"

#### Scenario: Copy code
- **WHEN** a member taps "Copy code"
- **THEN** "7K4P-2MXQ" is in the clipboard and the screen shows "Code copied"

#### Scenario: Reset code
- **WHEN** Emanuel, admin of "Mallorca Trip", taps "Reset code" and confirms
- **THEN** a new code is shown, and joining with "7K4P-2MXQ" says the code is not valid

#### Scenario: Only the admin can reset
- **WHEN** Anna, a member but not admin of "Mallorca Trip", opens Invite people
- **THEN** she sees the code, "Share code" and "Copy code", but no "Reset code"

### Requirement: Join a group with a code
A signed-in user SHALL be able to enter a join code on Join group. As soon as 8 characters are
entered, the screen SHALL show which group they are joining. "Join group" SHALL make the user an
active member right away and open the group, so they see all its expenses.

#### Scenario: Max joins Mallorca Trip
- **WHEN** Max, not yet a member, taps "Join with code", types "7K4P2MXQ" and sees "Mallorca Trip" with "Invited by Emanuel · 4 members", then taps "Join group"
- **THEN** "Mallorca Trip" opens with its expenses, and the group is in Max's list of groups

#### Scenario: Code with dash and small letters
- **WHEN** the user types "7k4p-2mxq"
- **THEN** it is read as "7K4P2MXQ" and "Mallorca Trip" is shown under "You are joining"

#### Scenario: Wrong or expired code
- **WHEN** the user enters "AAAA-BBBB", which belongs to no group or has expired
- **THEN** the screen shows "This code is not valid or has expired." and "Join group" stays disabled

#### Scenario: Already a member
- **WHEN** Anna, already a member of "Mallorca Trip", joins with its code
- **THEN** "Mallorca Trip" opens and she is not added a second time

#### Scenario: No connection while joining
- **WHEN** the phone has no internet and the user taps "Join group"
- **THEN** the screen stays open with the code and shows "No connection to the server. Check your internet."

### Requirement: Scan the QR code to join
Join group SHALL offer "Scan QR code". It SHALL open the camera after asking for permission and read
QR codes. When the QR code contains a valid join code, the code SHALL be filled in and the group
preview SHALL be shown as if the code had been typed. Any other QR code SHALL show "This QR code is
not a SettlUp join code." and leave the code field empty. The camera SHALL close after the first
code it reads.

#### Scenario: Scan the code of Mallorca Trip
- **WHEN** Max taps "Scan QR code" and points the camera at the QR code "7K4P-2MXQ" of "Mallorca Trip"
- **THEN** the camera closes, the code "7K4P – 2MXQ" is filled in and "You are joining Mallorca Trip" is shown

#### Scenario: QR code that is not a join code
- **WHEN** Max scans a QR code with "https://example.com"
- **THEN** "This QR code is not a SettlUp join code." is shown and the code field stays empty

#### Scenario: Camera not allowed
- **WHEN** Max has turned camera access off for SettlUp and taps "Scan QR code"
- **THEN** a note asks to allow the camera in the phone settings or to enter the code
