## ADDED Requirements

### Requirement: Delete photos with the group
Deleting a group SHALL also delete all its receipt photos. The same SHALL happen when the last
member leaves. If the photos cannot be deleted, the group SHALL still be deleted.

#### Scenario: Delete a group with photos
- **WHEN** the admin deletes a group that has an expense with a receipt photo
- **THEN** the group, its expenses and the photo are deleted
