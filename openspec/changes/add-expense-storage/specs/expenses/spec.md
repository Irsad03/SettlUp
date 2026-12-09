## ADDED Requirements

### Requirement: Expenses are stored
Every saved expense SHALL be stored on the server with its title, amount, payer, category, date,
split mode and each person's share, and SHALL still be there after the app is closed and opened
again. Edits and deletions SHALL be stored the same way.

#### Scenario: Expense survives a restart
- **WHEN** the user saves "Dinner at Can Paco" over €96.00, paid by Anna, split equally between You, Anna, Lisa and Max in "Mallorca Trip", and then closes and reopens the app
- **THEN** "Mallorca Trip" still lists "Dinner at Can Paco" with "Anna paid", "€96.00" and "you owe €24.00"

#### Scenario: Pie split is kept
- **WHEN** the user saves "Airbnb Palma" over €620.00 with the pie split 40 % Lisa, 20 % You, 20 % Anna, 20 % Max and reopens the expense
- **THEN** the detail shows €248.00 for Lisa and €124.00 for You, Anna and Max

#### Scenario: Edit survives a restart
- **WHEN** the user edits "Dinner at Can Paco" from €96.00 to €100.00, saves and restarts the app
- **THEN** the detail shows "€100.00" and €25.00 for each of the 4 people

#### Scenario: Delete survives a restart
- **WHEN** the user deletes "Dinner at Can Paco", confirms and restarts the app
- **THEN** "Dinner at Can Paco" is no longer in the list of "Mallorca Trip"

### Requirement: Group members share expenses
All active members of a group SHALL see the same expenses of that group. An expense saved, edited
or deleted by one member SHALL appear for the other members when they open the app or reload the
group list or group.

#### Scenario: Lisa sees Anna's expense
- **WHEN** Anna saves "Boat tour Dragonera" over €240.00 in "Mallorca Trip" and Lisa then pulls down to reload "Mallorca Trip" on her phone
- **THEN** Lisa's list shows "Boat tour Dragonera" with "Anna paid" and "you owe €60.00"

#### Scenario: Balances follow shared expenses
- **WHEN** Lisa reloads after Anna saved "Boat tour Dragonera" over €240.00 split equally between 4 people
- **THEN** Lisa's balance for "Mallorca Trip" is €60.00 lower than before

### Requirement: Only members can access expenses
Only active members of a group SHALL be able to read, add, edit or delete its expenses. The payer
and every person with a share SHALL be members of the group, and the shares SHALL add up exactly
to the amount; otherwise the server SHALL reject the expense.

#### Scenario: Outsider sees nothing
- **WHEN** a signed-in user who is not a member of "Mallorca Trip" loads expenses
- **THEN** no expense of "Mallorca Trip" is returned

#### Scenario: Shares must match the amount
- **WHEN** an expense over €96.00 arrives at the server with shares adding up to €95.00
- **THEN** the server rejects it and nothing is stored

### Requirement: Saving can fail safely
While an expense is being saved or deleted, the save or delete button SHALL be disabled and show
that it is working. If saving fails, the screen SHALL stay open with all entered values and show
a message, so the user can try again. If deleting fails, the expense SHALL stay and the detail
SHALL show a message together with the delete button.

#### Scenario: No connection while saving
- **WHEN** the phone has no internet and the user taps "Save expense" for "Dinner at Can Paco" over €96.00
- **THEN** the split screen stays open with €96.00 and the chosen split, and shows "No connection to the server. Check your internet."

#### Scenario: No connection while deleting
- **WHEN** the phone has no internet and the user deletes "Dinner at Can Paco" and confirms
- **THEN** the detail of "Dinner at Can Paco" stays open with "€96.00" and shows "No connection to the server. Check your internet." above "Delete expense"

#### Scenario: Button disabled while saving
- **WHEN** the user taps "Save expense" and the server has not answered yet
- **THEN** the button cannot be tapped a second time, so the expense is stored only once
