# Changelog

All notable changes to SQL Cyber Investigation are documented here.

This file distinguishes the development work completed before the GitHub repository was created from work carried out in GitHub. Earlier versions are recorded from the project's saved release files and conversation history; they are not historical GitHub commits. Exact release dates are not assigned where they have not been independently established.

## V3.1.0 - Complete SQL Learning Edition (2026-12-20)

- Expanded the investigation from 10 to 15 missions; reference solutions cover all 18 mandatory SQL features.
- Added login statistics, distinct network addresses, sorted and limited audit evidence, and a separate writable evidence register.
- Retained all 232 original evidence rows and unlocked tables progressively across seven tables.
- Set the fictional investigation timeline to 06:00–07:15.
- Renamed versioned application filenames to investigation.css, investigation.js and investigation-worker.js; updated all imports and test references.
- Renamed the SQL.js license text file to LICENSE-sqljs.txt without altering its contents.
- Updated README, including the 18-feature mission matrix and local startup instructions.
- All five automated test suites passed; the project owner confirmed the full browser playthrough. Production deployment remains pending.

## V3.0.0 - Blackout Protocol (2026-12-20)

### Added

- Gradient light and dark themes.
- Progressive evidence table unlocking.
- Interactive database graph navigation.
- Independent collapsible mission sections.
- Complete investigation restart and confirmation.
- Panel, query, mission and theme animations.
- Five weighted randomized interaction sounds.
- Adjustable volume and mute controls.

### Improved

- Database and query result readability.
- Purple and green table hover effects.
- SQL Field Guide formatting.
- Mission brief structure.
- Database graph zooming, panning and table movement.
- SQL access restrictions for locked tables.

### Verified

- All five automated test suites passed.
- All 10 original missions remain functional.
- Original dataset preserved: 232 records across 6 evidence tables.
- SQLite 3.45.2 runtime retained.

### Scope

This release focuses on the original learning experience.
Mandatory SQL feature coverage remains 8 of 18.
Production deployment is handled separately.


## 2026-12-19 — GitHub repository foundation

- Created the new repository for the TAK26 assignment; first commit contains only AGENTS.md (commit 9e035c8).
- Established issue-based development with acceptance criteria, duplicate checking, isolated branches, owner approval and one squash commit per approved issue.
- Issue #1: initial project README and documented development history.
- Existing V2.5.8 remains the deployed-game starting point; no new game release is claimed by this documentation change.

## 2026-12-19 - V2.5.8 source code import

- Issue #3 / PR #4: imported the original HTML and CSS.
- Issue #5: imported the JavaScript game engine, Web Worker, SQL.js runtime, WebAssembly and MIT license.
- Added the original automated test suite.
- Verified all 10 missions, alternative queries, database integrity and restart behavior.
- Confirmed SQLite version 3.45.2.
- Executed automated tests using Node.js v24.19.0.
- Preserved the existing V2.5.8 game without deploying changes to the live website.

## Prior development (before GitHub)

### V2.5.8 — English learning edition
- Removed the Estonian/English language switches; the game interface and evidence descriptions use English only.
- Preserved the six-table, 232-row dataset, ten missions, notes and progress behavior.
- Clarified English learning text and consistent SQL literals.
- Prepared a 41-page Estonian learning/teacher guide with exact English game text, ten reference queries, ten alternative queries, results, troubleshooting and the SQL field guide.

### V2.5.7 — Gold workspace controls
- Improved the active and disabled command buttons using a coherent gold color palette.
- Preserved red SQL error feedback and green successful result feedback.

### V2.5.6 — Collapsible panels
- Made the main panels collapsible so players can focus on the investigation.
- Set the evidence database to collapsed by default; aligned support panels and workspace controls.

### V2.5.5 — Interface revision
- Reorganized the support panel, SQL field guide, investigator notebook and case journal.
- Removed the visible scoring system; added a segmented mission progress indicator.
- Improved visual distinction between guidance, error and success feedback.

### V2.5.4 — Step-by-step progression
- Balanced JOIN difficulty and introduced increasingly complex query patterns.
- Made aliases optional and guidance more gradual.
- Ensured the final SQL result remains visible and the final accusation is submitted explicitly.

### V2.5.3 — Language-aware evidence display
- Removed mixed bilingual descriptions from the player's selected language view to make clue reading clearer.

### V2.5.2 — Learning-oriented mission wording
- Clarified what to read, which evidence to look for and how to reason from previous results.
- Improved hints and reference examples for beginner SQL learners.

### V2.5.1 — Retained query results
- Kept the previous query and result visible when advancing to the next mission, until another successful execution produces a new result.
- Helped learners maintain a chain of evidence across tasks.

### V2.5.0 — Expanded training case
- Increased the number of employees and supporting evidence.
- Built a more substantial investigation requiring progressive SQL and reading skills rather than guessing among a few people.

### V2.4.9 — Mission brief
- Separated emergency notices, narrative, assignments and explanations.
- Improved readability of mission text and speaker attribution.

### V2.4.8 — Graph View
- Added a schema relationship diagram alongside Table View.
- Displayed table relationships, keys and mission-relevant tables.

### V2.4.7 — Final accusation and notebook
- Added explicit final answer submission and case closure.
- Added the investigator's notebook for notes, IDs and evidence.

### V2.4.6 — Insider investigation
- Refined the story to distinguish the account used from the independently verified operator.

### V2.4.5 and earlier
- Built the original browser-based SQL investigation and iterated on loading, evidence tables, mission progression, language, layout and error handling.

## 2026-12-19 - SQL Autocomplete (Issue #7)
- Added optional SQL keyword suggestions with keyboard and mouse controls.
- Improved suggestions to work independently of query position, while prioritizing relevant keywords.
- Added automated autocomplete tests.
