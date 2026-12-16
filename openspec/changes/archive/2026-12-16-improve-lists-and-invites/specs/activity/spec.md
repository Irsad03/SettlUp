# Spec Delta

## ADDED Requirements

### Requirement: Activity by group
Above the list the tab SHALL offer the switch "By day" and "By group"; "By day" SHALL be selected
when the tab opens. "By group" SHALL show one header per group with its icon, name and number of
entries, in the order of "Your groups". All groups SHALL start closed. Tapping a header SHALL open
the group and list its entries, newest first, each with day and time ("12 Jun · 19:42"); tapping
it again SHALL close it. The filter chips SHALL keep working in both views.

#### Scenario: Open a group
- **WHEN** Emanuel selects "By group" and taps "WG Dornbirn"
- **THEN** the entries of "WG Dornbirn" are listed below its header, newest first, and the other groups stay closed

#### Scenario: Filter in the group view
- **WHEN** "By group" is selected, "WG Dornbirn" is open and Emanuel taps "Payments"
- **THEN** only the payments of "WG Dornbirn" are listed under its header
