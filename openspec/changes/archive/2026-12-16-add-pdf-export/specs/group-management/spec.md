# Spec Delta

## ADDED Requirements

### Requirement: Export a group as PDF
Group settings SHALL offer "Export as PDF" for every member. It SHALL create the same report as
"Export expenses" in the profile, but only for this group, and open the share sheet with it.

#### Scenario: Export Mallorca Trip
- **WHEN** Emanuel opens the settings of "Mallorca Trip" and taps "Export as PDF"
- **THEN** the share sheet opens with a PDF that contains only "Mallorca Trip"

#### Scenario: Group without expenses
- **WHEN** the group has no expenses and Emanuel taps "Export as PDF"
- **THEN** a note says "No expenses to export"
