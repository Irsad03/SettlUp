# receipt-photos Specification

## Purpose

An expense can have one optional receipt photo from the camera or gallery, visible to all group members. The app does not read the photo content (change add-receipt-photos).

## Requirements

### Requirement: Attach a receipt photo
Add expense SHALL offer "Add receipt photo" with the choices "Take photo" and "Choose from gallery".
After choosing, it SHALL show a small preview with "Remove". An expense SHALL have at most one
receipt photo, and the photo SHALL be optional. The app SHALL NOT read text or amounts from the photo.

#### Scenario: Pick from gallery
- **WHEN** the user taps "Add receipt photo", chooses "Choose from gallery" and picks a photo
- **THEN** the preview of that photo is shown with "Remove"

#### Scenario: Remove before saving
- **WHEN** the user taps "Remove" on the preview
- **THEN** "Add receipt photo" is shown again and no photo is saved with the expense

#### Scenario: Camera permission denied
- **WHEN** the user chooses "Take photo" and denies camera access
- **THEN** "Allow camera access in the settings to take a photo." is shown

### Requirement: Store the receipt photo
Saving an expense with a photo SHALL upload the photo and link it to the expense. Only members of
the expense's group SHALL be able to see or change it. If the upload fails, the expense SHALL stay
saved and "The receipt photo could not be uploaded." SHALL be shown.

#### Scenario: Save with photo
- **WHEN** the user saves "Dinner at Can Paco" with a receipt photo
- **THEN** the expense is stored and has a receipt photo

#### Scenario: Upload fails
- **WHEN** the photo upload fails while saving
- **THEN** the expense is still in the list and "The receipt photo could not be uploaded." is shown

#### Scenario: Not a member
- **WHEN** a person who is not a member of the group requests the photo
- **THEN** the server rejects the request

### Requirement: View the receipt photo
Expense detail SHALL show the receipt photo as a preview when the expense has one. Tapping it SHALL
open the photo full screen with "Close". All members of the group SHALL see the photo.

#### Scenario: Another member views the photo
- **WHEN** Markus opens "Dinner at Can Paco", which Emanuel saved with a photo
- **THEN** the detail shows the receipt preview and tapping it opens the photo full screen

#### Scenario: Expense without photo
- **WHEN** the user opens an expense without a photo
- **THEN** no receipt section is shown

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

### Requirement: Delete photos with the group
Deleting a group SHALL also delete all its receipt photos. The same SHALL happen when the last
member leaves. If the photos cannot be deleted, the group SHALL still be deleted.

#### Scenario: Delete a group with photos
- **WHEN** the admin deletes a group that has an expense with a receipt photo
- **THEN** the group, its expenses and the photo are deleted
