# Spec Delta

## ADDED Requirements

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
