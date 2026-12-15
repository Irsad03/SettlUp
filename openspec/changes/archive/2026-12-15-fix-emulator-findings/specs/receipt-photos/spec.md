# Spec Delta

## MODIFIED Requirements

### Requirement: Change or delete the receipt photo
Editing an expense SHALL allow replacing or removing its photo. Deleting an expense SHALL also
delete its photo. After saving a replaced photo, the detail SHALL show the new photo right away,
even when the photo is stored under the same path as before.

#### Scenario: Replace the photo
- **WHEN** the user edits "Dinner at Can Paco", picks a new photo and saves
- **THEN** the detail shows the new photo

#### Scenario: Replace under the same path
- **WHEN** the new photo of "Dinner at Can Paco" is stored under the same path as the old one
- **THEN** the detail loads a fresh link and shows the new photo without reopening the expense

#### Scenario: Delete the expense
- **WHEN** the user deletes an expense with a photo and confirms
- **THEN** the expense and its photo are deleted
