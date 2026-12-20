# SQL Cyber Investigation

**Operation: Blackout Protocol** — VIKK / TAK26 SQL learning project

[Public game on herkiaan.com](https://herkiaan.com/sql-games/sql-cyber-investigation/)

## Project status

**Current source version: V3.1.0 - Blackout Protocol**

An English-language SQL learning game developed for VIKK / TAK26.

V3.1 preserves the V3.0 interface, graph, autocomplete and sound system, and extends the investigation to 15 missions. V3.0.0 is the previous stable release. V3.1.0 is released and deployed on herkiaan.com.

The original 232 source evidence rows remain protected. The seventh table, case_evidence, is a separate working register that can be changed in designated missions.

The reference solutions now cover all 18 mandatory SQL features. The project owner confirmed successful completion of all 15 missions. See the [documented gameplay walkthrough](docs/screenshots/README.md) with 11 chronological screenshots and explanations. Warning: contains story spoilers.

See [CHANGELOG.md](CHANGELOG.md) for the development history.


## About the game

An incident at the fictional Northstar Labs has disrupted its payment system. As an incident analyst, the player receives instructions from Maya Chen, discovers records in a simulated evidence database, connects clues and identifies the verified operator responsible for the event.

The goal is to learn how SQL and reading comprehension work together, rather than memorizing queries or guessing a name. The findings form a chain: staff IDs, incident reports, login records, access permissions, interviews and independently verified audit records.

## Run locally

Extract all files to one directory. Start a local HTTP server from that directory:

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

Open http://127.0.0.1:8766/ in a browser. No extra SQL runtime download is required. Stop the server with Ctrl+C. Game progress and notes are stored locally in the browser.

## How to play (V3.1.0)

1. Open the public game or locally hosted version in a web browser.
2. Read **MISSION BRIEF** and **Your assignment**.
3. Open **EVIDENCE DATABASE** and inspect table names, columns and meanings. **Graph View** shows primary and foreign key relationships; **Table View** shows records.
4. Type one SQL statement into **SQL Query Editor**, then select **RUN SQL** (or Ctrl/Cmd + Enter).
5. Read **Query Results**. Use rows and values as evidence, and save useful clues in **NOTEBOOK**.
6. If needed, use **FIELD SUPPORT** (hints) and **SQL Field Guide** (examples).
7. When the result satisfies the assignment, select **Next mission**. Previous results remain visible until a new query returns results.
8. Complete the final evidence query and submit the full name using **Submit answer**.
9. Use **CASE JOURNAL - Restart investigation** to reset all progress, unlocked tables and investigator notes.

The current game contains 15 missions and seven tables: six original evidence tables with 232 fictional source records, plus the separate working register. SQL runs in the browser. Source evidence is protected; only the required register changes are accepted in missions 12–14. Incorrect results and SQL errors receive feedback; equivalent correct result sets or resulting states are accepted. The fictional story runs from 06:00 to 07:15 without a real-time deadline.

## Technology

| Component | Purpose |
| --- | --- |
| HTML | Game structure and controls |
| CSS | Interface, themes and responsive layout |
| JavaScript | Missions, query editor, progress and feedback |
| SQL.js / SQLite (WebAssembly) | Local browser database and actual execution of SQL |
| Nginx / VPS | Hosting the game on the author's own domain |
| Git / GitHub | Source control, issues, working branches and documentation |

**Database system:** SQLite via SQL.js/WebAssembly. SQLite version: **3.45.2**, verified on 19 December 2026 by executing `SELECT sqlite_version();` against the imported WebAssembly runtime. SQL.js uses the MIT license (see [LICENSE-sqljs.txt](LICENSE-sqljs.txt)). The exact SQL.js package version remains unverified.

Player SQL is not sent to the VPS's MariaDB database. Evidence is fictional, and progress and notes are stored locally in the browser.

## Mandatory SQL features — completion matrix

The following table maps all 18 mandatory features to their reference solutions. The game checks actual query results or database state rather than requiring identical SQL text, so equivalent alternatives can be accepted.

| # | Required feature | Mission reference |
| ---: | --- | --- |
| 1 | SELECT | 01 – employee register |
| 2 | FROM | 01 – choose the source table |
| 3 | DISTINCT | 05 – unique network addresses |
| 4 | WHERE | 02 – match incident title |
| 5 | Comparisons | 02 – equality |
| 6 | AND | 04 – IP and successful login |
| 7 | OR | 05 – either account ID |
| 8 | IN | 06 – shortlist of account holders |
| 9 | LIKE | 03 – report descriptions |
| 10 | ORDER BY | 11 – newest confirmed events first |
| 11 | LIMIT | 11 – three newest events |
| 12 | INNER JOIN | 07 – connect names and login records; SQLite JOIN |
| 13 | COUNT | 08 – login attempt counts |
| 14 | SUM | 08 – successful login totals |
| 15 | GROUP BY | 08 – one group per account |
| 16 | INSERT | 12 – register critical evidence |
| 17 | UPDATE | 13 – confirm the registered evidence |
| 18 | DELETE | 14 – discard the unverified draft |

**Reference solution coverage: 18 of 18.** The player-facing tasks and accepted result/state checks support all 15 missions. The project owner confirmed successful browser completion.

## Evidence table unlocks

| Mission | Table |
| ---: | --- |
| 01 | employees |
| 02 | incidents |
| 04 | logins |
| 09 | access_rights |
| 10 | interviews |
| 11 | audit_events |
| 12 | case_evidence |

## Source files

- `index.html` — game interface
- `investigation.css` — layout and styling
- `investigation.js` — game UI and mission controller
- `investigation-worker.js` — mission data, SQLite worker and validation
- `blackout-effects.js` — animations and sounds
- `sql-autocomplete.js` / `sql-autocomplete.css` — editor assistance
- `sql-wasm.js` / `sql-wasm.wasm` — bundled database runtime
- `LICENSE-sqljs.txt` — unchanged SQL.js license and notices
- `*-tests.cjs` — five automated test suites

## Interface improvements retained from V3.0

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

The self-contained V3.1 package has been tested by the project owner. V3.1.0 has been released on GitHub, deployed to the VPS and successfully played through by the project owner.

## Automated testing

Run the following commands with Node.js:

    node autocomplete-tests.cjs
    node schema-graph-tests.cjs
    node interface-tests.cjs
    node effects-tests.cjs
    node study-tests.cjs

All five test suites passed for the renamed V3.1.0.

- All 15 missions and all 18 reference SQL techniques: PASS
- Register INSERT, UPDATE, DELETE and state restoration: PASS
- Alternative SQL queries: PASS
- Incorrect results rejected: PASS
- Database integrity and progressive unlocking: PASS
- Graph navigation and table movement: PASS
- Complete investigation reset: PASS
- Sound selection and volume controls: PASS
- SQL autocomplete: PASS

Graph and interface tests use a simulated DOM. The SQLite tests execute actual SQL in the bundled WebAssembly runtime. The project owner confirmed the full browser playthrough.
