# SQL Cyber Investigation

**Operation: Silent Ledger** — VIKK / TAK26 SQL learning project

[Play the game on herkiaan.com](https://herkiaan.com/sql-games/sql-cyber-investigation/)

## Project status

The existing English-language V2.5.8 game is the starting point for this school project. It was developed before this GitHub repository was created. Its documented development history is in [CHANGELOG.md](CHANGELOG.md). The repository was initialized on 19 December 2026 with AGENTS.md as its only first-commit file.

The V2.5.8 interface and SQL engine have been imported and tested. The remaining mandatory SQL features, autocomplete and final playthrough evidence are subsequent tasks. The school requirements are not yet fully met.

## About the game

An incident at the fictional Northstar Labs has disrupted its payment system. As an incident analyst, the player receives instructions from Maya Chen, discovers records in a simulated evidence database, connects clues and identifies the verified operator responsible for the event.

The goal is to learn how SQL and reading comprehension work together, rather than memorizing queries or guessing a name. The findings form a chain: staff IDs, incident reports, login records, access permissions, interviews and independently verified audit records.

## How to play (V2.5.8)

1. Open the live game in a web browser.
2. Read **MISSION BRIEF** and **Your assignment**.
3. Open **EVIDENCE DATABASE** and inspect table names, columns and meanings. **Graph View** shows primary and foreign key relationships; **Table View** shows records.
4. Type one SQL statement into **SQL Query Editor**, then select **RUN SQL** (or Ctrl/Cmd + Enter).
5. Read **Query Results**. Use rows and values as evidence, and save useful clues in **NOTEBOOK**.
6. If needed, use **FIELD SUPPORT** (hints) and **SQL Field Guide** (examples).
7. When the result satisfies the assignment, select **Next mission**. Previous results remain visible until a new query returns results.
8. Complete the final evidence query and submit the full name using **Submit answer**.
9. Use **CASE JOURNAL → Restart investigation** to reset progress. Use **Clear notes** separately if you want to delete your notes.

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

The table reflects the actual V2.5.8 mission path, not just commands mentioned in the reference guide. The planned missions are not implemented yet.

| # | Required feature | Current/planned use |
| ---: | --- | --- |
| 1 | SELECT | Existing: missions 01–10 |
| 2 | FROM | Existing: missions 01–10 |
| 3 | DISTINCT | Planned: identify unique affected services |
| 4 | WHERE | Existing: mission 02, exact incident title |
| 5 | Comparisons | Existing: mission 02, equality |
| 6 | AND | Existing: mission 04, IP and successful login |
| 7 | OR | Planned: identify services matching alternative incident conditions |
| 8 | IN | Existing: mission 05, account ID shortlist |
| 9 | LIKE | Existing: mission 03, keyword in report descriptions |
| 10 | ORDER BY | Planned: rank recovery priorities |
| 11 | LIMIT | Planned: select highest-priority recovery targets |
| 12 | INNER JOIN | Existing: mission 06, employee and login records (`JOIN` is an inner join in SQLite) |
| 13 | COUNT | Planned: count affected records by service |
| 14 | SUM | Planned: calculate recovery costs or impact |
| 15 | GROUP BY | Planned: group the impact by service or department |
| 16 | INSERT | Planned: add a selected recovery action to a writable game-state table |
| 17 | UPDATE | Planned: change a selected recovery task's state |
| 18 | DELETE | Planned: remove a completed recovery task from the active queue |

Current mandatory feature coverage: **8 of 18** on the normal V2.5.8 path. Planned V3.0 changes will add the remaining ten. The mapping will be updated to match the tested final missions before submission.

## Planned V3.0 improvements

- Damage assessment with reporting, aggregation and prioritization.
- System recovery with meaningful player decisions and writable game-state data, separated from protected original evidence.
- SQL keyword autocomplete (e.g. SE → SELECT and FR → FROM where appropriate).
- Test actual result sets and state changes, including alternative valid queries.
- Document the exact database version, package the required runtime assets and capture genuine playthrough screenshots.

## Development workflow

Read [AGENTS.md](AGENTS.md) before making changes. Use issues with acceptance criteria, check for duplicates, develop on separate branches, review and approve work before merging one commit to main, then push, close the issue and delete its branch. Do not rewrite or invent the historical development record.

The complete playable release, screenshots and updated learning guide will be added as their related tasks are completed.

## Automated testing

The original V2.5.8 test suite is included in the repository.

Run with Node.js:

    node study-tests.cjs

Verified on 19 December 2026 using Node.js v24.19.0 and SQLite 3.45.2.

- All 10 missions: PASS
- Alternative SQL queries: PASS
- Incorrect results rejected: PASS
- 232 records and 6 tables: PASS
- Foreign key relationships: PASS
- Read-only evidence protection: PASS
- Final evidence and restart: PASS
- Raw SQL result display: PASS

These automated tests cover the original V2.5.8 game engine. A complete browser playthrough of the final V3.0 edition will be performed separately.