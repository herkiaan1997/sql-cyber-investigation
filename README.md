# SQL Cyber Investigation

**Operation: Blackout Protocol** — VIKK / TAK26 SQL learning project

[Play the game on herkiaan.com](https://herkiaan.com/sql-games/sql-cyber-investigation/)

## Project status

**Current source version: V3.0.0 - Blackout Protocol**

An English-language SQL learning game developed for VIKK / TAK26.

V3.0.0 introduces a redesigned interface, progressive evidence access, improved database navigation, SQL autocomplete, animations and an adjustable sound system.

The original 10 missions and read-only SQLite evidence database remain intact.

The school requirements are not yet fully met. The normal mission path covers 8 of the 18 mandatory SQL features.

See [CHANGELOG.md](CHANGELOG.md) for the development history.


## About the game

An incident at the fictional Northstar Labs has disrupted its payment system. As an incident analyst, the player receives instructions from Maya Chen, discovers records in a simulated evidence database, connects clues and identifies the verified operator responsible for the event.

The goal is to learn how SQL and reading comprehension work together, rather than memorizing queries or guessing a name. The findings form a chain: staff IDs, incident reports, login records, access permissions, interviews and independently verified audit records.

## How to play (V3.0.0)

1. Open the live game in a web browser.
2. Read **MISSION BRIEF** and **Your assignment**.
3. Open **EVIDENCE DATABASE** and inspect table names, columns and meanings. **Graph View** shows primary and foreign key relationships; **Table View** shows records.
4. Type one SQL statement into **SQL Query Editor**, then select **RUN SQL** (or Ctrl/Cmd + Enter).
5. Read **Query Results**. Use rows and values as evidence, and save useful clues in **NOTEBOOK**.
6. If needed, use **FIELD SUPPORT** (hints) and **SQL Field Guide** (examples).
7. When the result satisfies the assignment, select **Next mission**. Previous results remain visible until a new query returns results.
8. Complete the final evidence query and submit the full name using **Submit answer**.
9. Use **CASE JOURNAL - Restart investigation** to reset all progress, unlocked tables and investigator notes.

The current game contains ten missions, six evidence tables, 232 fictional records and 24 reference topics. SQL is executed in the player's browser. The current version protects evidence against writes. Incorrect results and SQL errors receive feedback; equivalent correct result sets are accepted.

## Technology

| Component | Purpose |
| --- | --- |
| HTML | Game structure and controls |
| CSS | Interface, themes and responsive layout |
| JavaScript | Missions, query editor, progress and feedback |
| SQL.js / SQLite (WebAssembly) | Local browser database and actual execution of SQL |
| Nginx / VPS | Hosting the game on the author's own domain |
| Git / GitHub | Source control, issues, working branches and documentation |

**Database system:** SQLite via SQL.js/WebAssembly. SQLite version: **3.45.2**, verified on 19 December 2026 by executing `SELECT sqlite_version();` against the imported WebAssembly runtime. SQL.js uses the MIT license (see [LICENSE-sql.js](LICENSE-sql.js)). The exact SQL.js package version remains unverified.

Player SQL is not sent to the VPS's MariaDB database. Evidence is fictional, and progress and notes are stored locally in the browser.

## Mandatory SQL features — completion matrix

The table reflects the actual V3.0.0 mission path, not just commands mentioned in the reference guide. The planned missions are not implemented yet.

| # | Required feature | Current/planned use |
| ---: | --- | --- |
| 1 | SELECT | Existing: missions 01–10 |
| 2 | FROM | Existing: missions 01–10 |
| 3 | DISTINCT | Not yet required by the normal mission path |
| 4 | WHERE | Existing: mission 02, exact incident title |
| 5 | Comparisons | Existing: mission 02, equality |
| 6 | AND | Existing: mission 04, IP and successful login |
| 7 | OR | Not yet required by the normal mission path |
| 8 | IN | Existing: mission 05, account ID shortlist |
| 9 | LIKE | Existing: mission 03, keyword in report descriptions |
| 10 | ORDER BY | Not yet required by the normal mission path |
| 11 | LIMIT | Not yet required by the normal mission path |
| 12 | INNER JOIN | Existing: mission 06, employee and login records (`JOIN` is an inner join in SQLite) |
| 13 | COUNT | Not yet required by the normal mission path |
| 14 | SUM | Not yet required by the normal mission path |
| 15 | GROUP BY | Not yet required by the normal mission path |
| 16 | INSERT | Not yet required by the normal mission path |
| 17 | UPDATE | Not yet required by the normal mission path |
| 18 | DELETE | Not yet required by the normal mission path |

Current mandatory feature coverage: **8 of 18** on the normal V3.0.0 mission path. The remaining ten features are not part of this release.

## V3.0.0 improvements

- Gradient light and dark themes with animated transitions.
- Improved table readability and themed row highlighting.
- Interactive database graph with zoom, panning and movable tables.
- Progressive table unlocking based on mission progression.
- SQL access restricted to unlocked evidence tables.
- Collapsible mission brief sections.
- Improved SQL Field Guide and autocomplete.
- Complete investigation reset with confirmation.
- Panel, query and mission animations.
- Five weighted randomized click sounds.
- Adjustable sound volume, 70% default and mute controls.


## Development workflow

Read [AGENTS.md](AGENTS.md) before making changes. Use issues with acceptance criteria, check for duplicates, develop on separate branches, review and approve work before merging one commit to main, then push, close the issue and delete its branch. Do not rewrite or invent the historical development record.

The complete playable release, screenshots and updated learning guide will be added as their related tasks are completed.

## Automated testing

Run the following commands with Node.js:

    node autocomplete-tests.cjs
    node schema-graph-tests.cjs
    node interface-tests.cjs
    node effects-tests.cjs
    node study-tests.cjs

All five test suites passed for the V3.0.0 release candidate.

- All 10 original missions: PASS
- Alternative SQL queries: PASS
- Incorrect results rejected: PASS
- Database integrity and progressive unlocking: PASS
- Graph navigation and table movement: PASS
- Complete investigation reset: PASS
- Sound selection and volume controls: PASS
- SQL autocomplete: PASS

Graph and interface tests use a simulated DOM. Full browser playthrough evidence remains a separate task.
