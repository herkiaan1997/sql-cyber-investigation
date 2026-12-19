'use strict';
importScripts('sql-wasm.js');
const names=[
  "employees",
  "logins",
  "access_rights",
  "incidents",
  "audit_events",
  "interviews",
  "case_evidence"
];
const seed="PRAGMA foreign_keys=ON;\nCREATE TABLE employees(id INTEGER PRIMARY KEY,name TEXT NOT NULL,department TEXT NOT NULL,status TEXT NOT NULL);\nINSERT INTO employees VALUES\n(1,'Martin Tamm','IT','active'),\n(2,'Laura Saar','Finance','active'),\n(3,'Kevin Kask','Support','active'),\n(4,'Anna Paju','HR','active'),\n(5,'Sofia Reed','Security','active'),\n(6,'Daniel Park','Operations','active'),\n(7,'Marta Ruut','IT','active'),\n(8,'Oliver Sepp','Finance','active'),\n(9,'Nora Laan','Support','active'),\n(10,'Markus Kivi','HR','active'),\n(11,'Eliise Pärn','Security','active'),\n(12,'Rasmus Lepp','Operations','active'),\n(13,'Hanna Vool','IT','active'),\n(14,'Robin Aas','Finance','active'),\n(15,'Mia Hunt','Support','active'),\n(16,'Erik Kallas','HR','active'),\n(17,'Kaisa Mänd','Security','active'),\n(18,'Andres Vaher','Operations','active'),\n(19,'Liisa Oja','IT','active'),\n(20,'Samuel Berg','Finance','active'),\n(21,'Grete Kuusk','Support','active'),\n(22,'Tobias Hall','HR','active'),\n(23,'Adrian Mets','Security','active'),\n(24,'Elina Raud','Operations','active'),\n(25,'Kristjan Kukk','IT','active'),\n(26,'Riin Ots','Finance','active'),\n(27,'Viktor Rand','Support','active'),\n(28,'Emma Vesk','HR','active'),\n(29,'Oskar Põld','Security','active'),\n(30,'Helena Sild','Operations','active');\nCREATE TABLE logins(id INTEGER PRIMARY KEY,employee_id INTEGER REFERENCES employees(id),ip TEXT,success INTEGER,event_time TEXT);\nINSERT INTO logins VALUES\n(1,8,'192.0.2.13',1,'05:07'),\n(2,15,'192.0.2.16',1,'05:14'),\n(3,22,'192.0.2.19',1,'05:21'),\n(4,29,'192.0.2.22',1,'05:28'),\n(5,6,'192.0.2.25',0,'05:35'),\n(6,13,'192.0.2.28',1,'05:42'),\n(7,20,'192.0.2.31',1,'05:49'),\n(8,27,'192.0.2.34',1,'05:56'),\n(9,4,'192.0.2.37',1,'05:03'),\n(10,11,'192.0.2.40',0,'05:10'),\n(11,18,'192.0.2.43',1,'05:17'),\n(12,25,'192.0.2.46',1,'05:24'),\n(13,2,'192.0.2.49',1,'05:31'),\n(14,9,'192.0.2.52',1,'05:38'),\n(15,16,'192.0.2.55',0,'05:45'),\n(16,23,'192.0.2.58',1,'05:52'),\n(17,30,'192.0.2.61',1,'05:59'),\n(18,7,'192.0.2.64',1,'05:06'),\n(19,14,'192.0.2.67',1,'05:13'),\n(20,21,'192.0.2.70',0,'05:20'),\n(21,28,'192.0.2.73',1,'05:27'),\n(22,5,'192.0.2.76',1,'05:34'),\n(23,12,'192.0.2.79',1,'05:41'),\n(24,19,'192.0.2.82',1,'05:48'),\n(25,26,'192.0.2.85',0,'05:55'),\n(26,3,'192.0.2.88',1,'05:02'),\n(27,10,'192.0.2.91',1,'05:09'),\n(28,17,'192.0.2.94',1,'05:16'),\n(29,24,'192.0.2.97',1,'05:23'),\n(30,1,'192.0.2.10',0,'05:30'),\n(31,8,'192.0.2.13',1,'05:37'),\n(32,15,'192.0.2.16',1,'05:44'),\n(33,22,'192.0.2.19',1,'05:51'),\n(34,29,'192.0.2.22',1,'05:58'),\n(35,6,'192.0.2.25',0,'05:05'),\n(36,13,'192.0.2.28',1,'05:12'),\n(37,20,'192.0.2.31',1,'05:19'),\n(38,27,'192.0.2.34',1,'05:26'),\n(39,4,'192.0.2.37',1,'05:33'),\n(40,11,'192.0.2.40',0,'05:40'),\n(41,18,'192.0.2.43',1,'05:47'),\n(42,25,'192.0.2.46',1,'05:54'),\n(43,2,'192.0.2.49',1,'05:01'),\n(44,9,'192.0.2.52',1,'05:08'),\n(45,16,'192.0.2.55',0,'05:15'),\n(46,23,'192.0.2.58',1,'05:22'),\n(47,30,'192.0.2.61',1,'05:29'),\n(48,7,'192.0.2.64',1,'05:36'),\n(49,14,'192.0.2.67',1,'05:43'),\n(50,21,'192.0.2.70',0,'05:50'),\n(51,28,'192.0.2.73',1,'05:57'),\n(52,5,'192.0.2.76',1,'05:04'),\n(53,12,'192.0.2.79',1,'05:11'),\n(54,19,'192.0.2.82',1,'05:18'),\n(55,26,'192.0.2.85',0,'05:25'),\n(56,3,'192.0.2.88',1,'05:32'),\n(57,10,'192.0.2.91',1,'05:39'),\n(58,17,'192.0.2.94',1,'05:46'),\n(59,24,'192.0.2.97',1,'05:53'),\n(60,1,'192.0.2.10',0,'05:00'),\n(61,8,'192.0.2.13',1,'05:07'),\n(62,15,'192.0.2.16',1,'05:14'),\n(63,22,'192.0.2.19',1,'05:21'),\n(64,29,'192.0.2.22',1,'05:28'),\n(65,6,'192.0.2.25',0,'05:35'),\n(66,13,'192.0.2.28',1,'05:42'),\n(67,20,'192.0.2.31',1,'05:49'),\n(68,27,'192.0.2.34',1,'05:56'),\n(69,4,'192.0.2.37',1,'05:03'),\n(70,11,'192.0.2.40',0,'05:10'),\n(71,18,'192.0.2.43',1,'05:17'),\n(72,25,'192.0.2.46',1,'05:24'),\n(73,2,'192.0.2.49',1,'05:31'),\n(74,9,'192.0.2.52',1,'05:38'),\n(75,3,'203.0.113.77',0,'05:41'),\n(76,11,'203.0.113.77',1,'05:44'),\n(77,19,'203.0.113.77',1,'05:47'),\n(78,26,'203.0.113.77',1,'05:49'),\n(79,3,'203.0.113.77',1,'05:52'),\n(80,17,'203.0.113.77',0,'05:55');\nCREATE TABLE access_rights(id INTEGER PRIMARY KEY,employee_id INTEGER REFERENCES employees(id),resource TEXT,approved INTEGER);\nINSERT INTO access_rights VALUES\n(1,1,'server',1),\n(2,2,'finance',1),\n(3,3,'support',1),\n(4,4,'hr',1),\n(5,5,'security',1),\n(6,6,'operations',1),\n(7,7,'server',1),\n(8,8,'finance',1),\n(9,9,'support',1),\n(10,10,'hr',1),\n(11,11,'security',1),\n(12,12,'operations',1),\n(13,13,'server',1),\n(14,14,'finance',1),\n(15,15,'support',1),\n(16,16,'hr',1),\n(17,17,'security',1),\n(18,18,'operations',1),\n(19,19,'server',1),\n(20,20,'finance',1),\n(21,21,'support',1),\n(22,22,'hr',1),\n(23,23,'security',1),\n(24,24,'operations',1),\n(25,25,'server',1),\n(26,26,'finance',1),\n(27,27,'support',1),\n(28,28,'hr',1),\n(29,29,'security',1),\n(30,30,'operations',1),\n(31,3,'finance_admin',0),\n(32,11,'finance_admin',0),\n(33,19,'finance_admin',0),\n(34,26,'finance_admin',1),\n(35,23,'finance_admin',1),\n(36,7,'finance_admin',1),\n(37,8,'finance_admin',0),\n(38,12,'finance_admin',1),\n(39,1,'backup_console',0),\n(40,3,'backup_console',0),\n(41,11,'backup_console',0),\n(42,19,'backup_console',0),\n(43,23,'backup_console',0),\n(44,26,'backup_console',1),\n(45,28,'backup_console',1);\nCREATE TABLE incidents(id INTEGER PRIMARY KEY,title TEXT,status TEXT,description TEXT);\nINSERT INTO incidents VALUES\n(1,'Printer delay','resolved','Printer queue stuck'),\n(2,'VPN alert','resolved','Expired token'),\n(3,'Backup maintenance','resolved','Planned backup test'),\n(4,'Mail queue','resolved','Mail delivery delayed'),\n(5,'Inventory sync','resolved','Scheduled sync'),\n(6,'Password reset','resolved','Approved reset'),\n(7,'Network test','resolved','Switch diagnostics'),\n(8,'Badge replacement','resolved','Lost badge replaced'),\n(9,'Report delay','resolved','Slow report'),\n(10,'Storage warning','resolved','backup disk capacity'),\n(11,'Training exercise','resolved','Practice alert'),\n(12,'Morning payment outage','open','backup disabled; external session 203.0.113.77 at 05:52'),\n(13,'Access review','resolved','Routine permission review'),\n(14,'Invoice mismatch','resolved','Earlier corrected invoice'),\n(15,'Account lock','resolved','Old login failure');\nCREATE TABLE audit_events(id INTEGER PRIMARY KEY,incident_id INTEGER REFERENCES incidents(id),actor_id INTEGER REFERENCES employees(id),account_id INTEGER REFERENCES employees(id),action TEXT,event_time TEXT,verified INTEGER,severity TEXT);\nINSERT INTO audit_events VALUES\n(1,1,4,4,'read_report','05:11',1,'normal'),\n(2,2,7,7,'inspect_alert','05:22',1,'normal'),\n(3,3,10,10,'check_backup','05:33',1,'normal'),\n(4,4,13,13,'review_invoice','05:44',1,'normal'),\n(5,5,16,16,'read_report','05:55',1,'normal'),\n(6,6,19,19,'inspect_alert','05:06',1,'normal'),\n(7,7,22,22,'check_backup','05:17',1,'critical'),\n(8,8,25,25,'review_invoice','05:28',0,'normal'),\n(9,9,28,28,'read_report','05:39',1,'normal'),\n(10,10,1,1,'inspect_alert','05:50',1,'normal'),\n(11,11,4,4,'check_backup','05:01',1,'normal'),\n(12,13,7,7,'review_invoice','05:12',1,'normal'),\n(13,14,10,10,'read_report','05:23',1,'normal'),\n(14,15,13,13,'inspect_alert','05:34',1,'critical'),\n(15,1,16,16,'check_backup','05:45',1,'normal'),\n(16,2,19,19,'review_invoice','05:56',0,'normal'),\n(17,3,22,22,'read_report','05:07',1,'normal'),\n(18,4,25,25,'inspect_alert','05:18',1,'normal'),\n(19,5,28,28,'check_backup','05:29',1,'normal'),\n(20,6,1,1,'review_invoice','05:40',1,'normal'),\n(21,7,4,4,'read_report','05:51',1,'critical'),\n(22,8,7,7,'inspect_alert','05:02',1,'normal'),\n(23,9,10,10,'check_backup','05:13',1,'normal'),\n(24,10,13,13,'review_invoice','05:24',0,'normal'),\n(25,11,16,16,'read_report','05:35',1,'normal'),\n(26,13,19,19,'inspect_alert','05:46',1,'normal'),\n(27,14,22,22,'check_backup','05:57',1,'normal'),\n(28,15,25,25,'review_invoice','05:08',1,'critical'),\n(29,1,28,28,'read_report','05:19',1,'normal'),\n(30,2,1,1,'inspect_alert','05:30',1,'normal'),\n(31,3,4,4,'check_backup','05:41',1,'normal'),\n(32,4,7,7,'review_invoice','05:52',0,'normal'),\n(33,5,10,10,'read_report','05:03',1,'normal'),\n(34,6,13,13,'inspect_alert','05:14',1,'normal'),\n(35,7,16,16,'check_backup','05:25',1,'critical'),\n(36,8,19,19,'review_invoice','05:36',1,'normal'),\n(37,9,22,22,'read_report','05:47',1,'normal'),\n(38,10,25,25,'inspect_alert','05:58',1,'normal'),\n(39,11,28,28,'check_backup','05:09',1,'normal'),\n(40,13,1,1,'review_invoice','05:20',0,'normal'),\n(41,14,4,4,'read_report','05:31',1,'normal'),\n(42,15,7,7,'inspect_alert','05:42',1,'critical'),\n(43,12,11,11,'read_report','05:44',1,'normal'),\n(44,12,19,19,'review_invoice','05:47',1,'normal'),\n(45,12,26,26,'check_backup','05:49',1,'normal'),\n(46,12,3,3,'payment_override','05:53',0,'critical'),\n(47,12,23,3,'disable_backup','05:54',1,'critical'),\n(48,12,23,3,'payment_override','05:55',1,'critical'),\n(49,12,5,3,'inspect_alert','05:58',1,'normal'),\n(50,12,23,3,'erase_audit','05:57',1,'critical');\nCREATE TABLE interviews(id INTEGER PRIMARY KEY,incident_id INTEGER REFERENCES incidents(id),employee_id INTEGER REFERENCES employees(id),statement TEXT);\nINSERT INTO interviews VALUES\n(1,3,1,'Routine backup test'),\n(2,7,8,'Network inspection'),\n(3,10,4,'Disk warning'),\n(4,12,3,'My account was used, but I was away from the terminal. Account ID 3.'),\n(5,12,5,'The terminal audit checks badges independently: verified = 1 confirms the operator; actor_id is not account_id.'),\n(6,12,14,'The terminal showed a payment_override action during incident 12.'),\n(7,12,11,'I opened an ordinary report.'),\n(8,12,19,'I reviewed an invoice.'),\n(9,12,26,'I checked a scheduled job.'),\n(10,13,2,'Access review finished'),\n(11,14,20,'Invoice corrected'),\n(12,15,7,'Old login lock');\n";
const registrySeed="CREATE TABLE case_evidence(id INTEGER PRIMARY KEY,audit_event_id INTEGER NOT NULL UNIQUE REFERENCES audit_events(id),status TEXT NOT NULL CHECK(status IN ('draft','pending','confirmed')));\nINSERT INTO case_evidence VALUES (1,46,'draft');\n";
const tasks=[
  {
    "tag": "06:00 · EMERGENCY BRIEF",
    "title": "Who works here?",
    "story": "“Good morning, analyst. Someone has disrupted our payment system. Thirty people work here. We need evidence before we accuse anyone. Start with the employee register (employees). Find out who works here.”",
    "objective": "Show every row and column in employees. Open panel 03 to see the table.",
    "why": "Why it matters: The employee ID connects a person to other records. A name alone is not evidence.",
    "hint": "Start with SELECT. Use * for every column and FROM to choose the table. The name is shown in panel 03.",
    "success": "Good work. We have the staff register. Let us find the incident report next.",
    "sql": "SELECT * FROM employees;",
    "guide": [
      "SELECT",
      "*",
      "FROM"
    ],
    "targets": [
      "employees"
    ]
  },
  {
    "tag": "06:05 · CASE REGISTER",
    "title": "Find the morning report",
    "story": "“The control room filed a report titled Morning payment outage. The incident register (incidents) also contains older reports. Find the report with this exact title and keep its case ID.”",
    "objective": "Show every column of the report with the exact title. Note its id and read its description.",
    "why": "Why it matters: The case ID separates our investigation from earlier incidents.",
    "hint": "Look at the columns of incidents. The title column holds the report title. WHERE and = select an exact match; text belongs in single quotes.",
    "success": "Report found. Keep its ID and description. We need to compare it with other reports.",
    "sql": "SELECT * FROM incidents WHERE title = 'Morning payment outage';",
    "guide": [
      "SELECT",
      "WHERE",
      "="
    ],
    "targets": [
      "incidents"
    ]
  },
  {
    "tag": "06:10 · TEXT SEARCH",
    "title": "A word in the reports",
    "story": "“A technician remembers the word backup in a report. Other reports may contain it too. Search the incident descriptions for this word, then compare the results with the case ID you found. Our report mentions an external IP address.”",
    "objective": "Show every column of incidents whose description contains backup. Find the IP address in your case and note it.",
    "why": "Why it matters: A partial match helps when we know only part of the text. The case ID tells us which result matters.",
    "hint": "Use LIKE instead of = for a partial text match. A % on each side lets other text appear before and after the word.",
    "success": "Read the matching descriptions. Keep the external IP of the current incident in your notebook.",
    "sql": "SELECT * FROM incidents WHERE description LIKE '%backup%';",
    "guide": [
      "SELECT",
      "WHERE",
      "LIKE",
      "%"
    ],
    "targets": [
      "incidents"
    ]
  },
  {
    "tag": "06:15 · LOGIN RECORDS",
    "title": "Who got into the system?",
    "story": "“We have an external IP address. Who managed to sign in from it? Look in the login history (logins). Ignore failed attempts for now. The success column shows whether each login worked.”",
    "objective": "Show every column of the successful logins from the IP address you found. Note all employee_id values.",
    "why": "Why it matters: Both conditions must match. A shared IP can belong to several accounts; it does not prove who operated them.",
    "hint": "Check the meanings of ip and success in panel 03. Combine both conditions with AND. An IP is text (single quotes); success is a number.",
    "success": "Several accounts used this address. Keep their IDs; the account owner may not be the operator.",
    "sql": "SELECT * FROM logins WHERE ip = '203.0.113.77' AND success = 1;",
    "guide": [
      "SELECT",
      "WHERE",
      "=",
      "AND"
    ],
    "targets": [
      "logins"
    ]
  },
  {
    "tag": "06:20 · ACCOUNT FOOTPRINT",
    "title": "Trace the two accounts",
    "story": "“Two of the account IDs stand at the start of our shortlist when sorted numerically. Check which network addresses those two accounts have used. Repeated addresses do not need to be listed twice.”",
    "objective": "From logins, show only the distinct ip values for employee_id 3 or 11.",
    "why": "Two accounts may share an IP address. Duplicate records should not inflate the list of network locations.",
    "hint": "Use DISTINCT before ip, and join the two employee_id conditions with OR.",
    "success": "Unique network addresses recorded. Now identify the owners of the successful external logins.",
    "sql": "SELECT DISTINCT ip FROM logins WHERE employee_id = 3 OR employee_id = 11;",
    "guide": [
      "SELECT",
      "DISTINCT",
      "WHERE",
      "OR"
    ],
    "targets": [
      "logins"
    ]
  },
  {
    "tag": "06:25 · SHORTLIST",
    "title": "Find the people behind the IDs",
    "story": "“The login records gave us account IDs, not names. Go back to the employee register. Find all the people on that list in one query.”",
    "objective": "Show every column of employees for the employee IDs you found in mission 04.",
    "why": "Why it matters: We now have a shortlist of account owners. It is not a list of proven offenders.",
    "hint": "The id in employees matches employee_id in logins. IN accepts a list of numeric IDs in parentheses, separated by commas.",
    "success": "Account owners found. Next we will connect their names to login times.",
    "sql": "SELECT * FROM employees WHERE id IN (3, 11, 19, 26);",
    "guide": [
      "SELECT",
      "WHERE",
      "IN"
    ],
    "targets": [
      "employees"
    ]
  },
  {
    "tag": "06:30 · CONNECT EVIDENCE",
    "title": "Connect names to login records",
    "story": "“We have a shortlist. The login history contains account IDs, but not names. I need one timeline showing names, IP addresses and times for all logins. We will narrow it down later.”",
    "objective": "Show three columns in this order: employee name (name), IP (ip) and time (event_time). Join employees and logins. Include all logins; no filter yet.",
    "why": "Why it matters: The shared employee ID connects names to login records. We can now read the information together.",
    "hint": "Open the JOIN / ON entry in the SQL guide. The graph shows the link between employees.id and logins.employee_id. Start with SELECT, FROM and JOIN; ON tells SQL which IDs must match. Use full table names before columns. No WHERE or alias is needed yet.",
    "success": "Names and login records are connected. Keep your shortlist from mission 06; a login under an account does not prove its owner was present.",
    "sql": "SELECT employees.name, logins.ip, logins.event_time FROM employees JOIN logins ON employees.id = logins.employee_id;",
    "guide": [
      "SELECT",
      "FROM",
      "JOIN / ON"
    ],
    "targets": [
      "employees",
      "logins"
    ]
  },
  {
    "tag": "06:35 · LOGIN ANALYSIS",
    "title": "Compare login activity",
    "story": "“We need to prioritize the accounts that used the external address. Some attempts failed; a successful login is recorded as 1, a failure as 0. Summarize the activity rather than reading every row.”",
    "objective": "For the external IP from mission 03, return employee_id, count of all attempts and sum of success values (in that order). Group by employee_id.",
    "why": "COUNT measures attempts while SUM of the 0/1 success flag measures successful attempts. Grouping gives one row per account.",
    "hint": "Filter ip with WHERE. SELECT employee_id, COUNT(*), SUM(success), then GROUP BY employee_id.",
    "success": "The account activity is summarized. Compare attempts and successes before examining permissions.",
    "sql": "SELECT employee_id, COUNT(*), SUM(success) FROM logins WHERE ip = '203.0.113.77' GROUP BY employee_id;",
    "guide": [
      "SELECT",
      "COUNT(*)",
      "SUM",
      "GROUP BY",
      "WHERE"
    ],
    "targets": [
      "logins"
    ]
  },
  {
    "tag": "06:40 · PERMISSIONS",
    "title": "Who could manage the payment system?",
    "story": "“Now check who could manage the payment system. The permission is called finance_admin. I want to see everyone who has it, whether it was approved or not. Compare the names with your shortlist. Unapproved access is suspicious, but not proof of sabotage.”",
    "objective": "Show three columns in order: name, resource and approved. Join employees and access_rights. Keep only finance_admin permissions, with both approval states. Compare the names with mission 06.",
    "why": "Why it matters: A WHERE condition after JOIN lets us focus on the relevant records. The approval state helps distinguish authorized access from a policy violation.",
    "hint": "Use the same JOIN pattern as before, but connect employees.id to access_rights.employee_id. Add one WHERE condition after ON: use resource and the permission name from the story. Show both approval states; 0 means unapproved, 1 means approved.",
    "success": "Good. Compare approval states with the earlier shortlist. Permissions alone cannot identify the operator. Let us hear the witnesses.",
    "sql": "SELECT employees.name, access_rights.resource, access_rights.approved FROM employees JOIN access_rights ON employees.id = access_rights.employee_id WHERE access_rights.resource = 'finance_admin';",
    "guide": [
      "SELECT",
      "JOIN / ON",
      "WHERE",
      "=",
      "JOIN + WHERE"
    ],
    "targets": [
      "employees",
      "access_rights"
    ]
  },
  {
    "tag": "06:45 · WITNESS STATEMENTS",
    "title": "Hear the witnesses by name",
    "story": "“Security interviewed several people. Look for statements about our case that mention terminal. I want to know who said what. One witness describes an account, another explains the audit, and another mentions an action.”",
    "objective": "Show two columns in order: witness name (name) and statement. Join employees and interviews. Keep statements for your case ID containing terminal. Note the account ID and action.",
    "why": "Why it matters: We can link the witness to the statement, but a witness is not automatically a suspect. Short table names make a longer query easier to read.",
    "hint": "Connect employees.id and interviews.employee_id. Use the incident_id filter from mission 02 and LIKE with % around the word from the story; combine them with AND. Try AS in the guide to shorten table names, or keep full names. Both are accepted.",
    "success": "Read the three statements. Keep the account ID, the meaning of verified and the exact payment-changing action.",
    "sql": "SELECT e.name, w.statement FROM employees AS e JOIN interviews AS w ON e.id = w.employee_id WHERE w.incident_id = 12 AND w.statement LIKE '%terminal%';",
    "guide": [
      "SELECT",
      "JOIN / ON",
      "AS",
      "WHERE",
      "LIKE",
      "%",
      "AND",
      "JOIN + AS",
      "JOIN + WHERE"
    ],
    "targets": [
      "employees",
      "interviews"
    ]
  },
  {
    "tag": "06:50 · INDEPENDENT AUDIT",
    "title": "Prioritize the latest audit events",
    "story": "“The witnesses gave us an account ID and explained the independent audit. We need the three most recent confirmed events for this case and account. The board only wants the latest evidence in the initial report.”",
    "objective": "Show audit_events.id, account_id, actor_id, action, event_time and incidents.title. Match the case ID, account ID and verified = 1. Sort event_time newest first, then return only three rows. Find the payment-changing event mentioned in mission 10.",
    "why": "Ordering and limiting the records identifies the latest confirmed events, not an arbitrary sample.",
    "hint": "Connect audit_events.incident_id to incidents.id. Use three WHERE conditions joined with AND: incident_id, account_id and verified. Check the column guide for the values. Qualify id with the audit table name or its alias, because both tables have an id column. Add ORDER BY a.event_time DESC and LIMIT 3. Read the action column.",
    "success": "The confirmed audit is connected to the case. Note the audit record ID for the payment-changing action, not the account ID or operator ID.",
    "sql": "SELECT a.id, a.account_id, a.actor_id, a.action, a.event_time, i.title FROM audit_events AS a JOIN incidents AS i ON a.incident_id = i.id WHERE a.incident_id = 12 AND a.account_id = 3 AND a.verified = 1 ORDER BY a.event_time DESC LIMIT 3;",
    "guide": [
      "SELECT",
      "JOIN / ON",
      "AS",
      "WHERE",
      "AND",
      "JOIN + AS",
      "JOIN + WHERE",
      "ORDER BY",
      "ASC / DESC",
      "LIMIT"
    ],
    "targets": [
      "audit_events",
      "incidents"
    ],
    "ordered": true
  },
  {
    "tag": "06:55 · EVIDENCE REGISTER",
    "title": "Register the critical event",
    "story": "“The board opened a separate working register (case_evidence). One draft lead is already in it. Add the confirmed payment-changing event you identified in mission 11 as a pending entry. Do not edit the original audit.”",
    "objective": "Insert a new row into case_evidence with id 2, the audit_event_id from mission 11, and status pending.",
    "why": "The working register records your decisions without changing source evidence.",
    "hint": "Use INSERT INTO case_evidence (id, audit_event_id, status) VALUES (...). Text status uses single quotes.",
    "success": "New evidence registered. Review the independent verification before accepting it.",
    "sql": "INSERT INTO case_evidence (id, audit_event_id, status) VALUES (2, 48, 'pending');",
    "guide": [
      "INSERT / VALUES"
    ],
    "targets": [
      "case_evidence",
      "audit_events"
    ],
    "write": true
  },
  {
    "tag": "07:00 · VERIFY THE REGISTER",
    "title": "Confirm the reliable evidence",
    "story": "“The payment-changing audit event has verified = 1. Confirm your new entry in the working register. Leave the old draft untouched for now.”",
    "objective": "Change the status of case_evidence row id 2 to confirmed. Do not update other rows.",
    "why": "An UPDATE with a precise WHERE protects other records. A confirmed registry entry carries a verified lead into the final report.",
    "hint": "Use UPDATE case_evidence SET status = ... WHERE id = ...;",
    "success": "Your critical evidence is confirmed. Now discard the unverified draft.",
    "sql": "UPDATE case_evidence SET status = 'confirmed' WHERE id = 2;",
    "guide": [
      "UPDATE / SET",
      "WHERE",
      "="
    ],
    "targets": [
      "case_evidence",
      "audit_events"
    ],
    "write": true
  },
  {
    "tag": "07:05 · REMOVE THE FALSE LEAD",
    "title": "Discard the unverified draft",
    "story": "“The old draft references an audit record with verified = 0. We must not accuse someone based on an unverified record. Remove the draft from the working register, never from audit_events.”",
    "objective": "Delete only the draft row from case_evidence. Keep your confirmed entry.",
    "why": "Removing a misleading lead from the working register prevents it from appearing in the final report. Source evidence stays intact.",
    "hint": "Use DELETE FROM case_evidence WHERE status = ...; Inspect the status column before writing.",
    "success": "Only the confirmed evidence remains. Build the final report from the register.",
    "sql": "DELETE FROM case_evidence WHERE status = 'draft';",
    "guide": [
      "DELETE FROM",
      "WHERE",
      "="
    ],
    "targets": [
      "case_evidence",
      "audit_events"
    ],
    "write": true
  },
  {
    "tag": "07:10 · FINAL EVIDENCE",
    "title": "The final chain of evidence",
    "story": "“We have a confirmed working-register entry for the payment change. Connect it to the independent audit, the employee register and the incident report. Then tell me who was responsible.”",
    "objective": "Show four columns in order: employee name, department, action and incident title. Join case_evidence to audit_events using audit_event_id, then employees through actor_id and incidents through incident_id. Keep confirmed entries only.",
    "why": "The final report uses the evidence you registered, verified and cleaned. The actual operator is not necessarily the account owner.",
    "hint": "Start with case_evidence AS c. JOIN audit_events AS a ON c.audit_event_id = a.id. Then join employees AS e through a.actor_id and incidents AS i through a.incident_id. Filter c.status to confirmed.",
    "success": "Your evidence report is ready. Read the result and submit your own accusation.",
    "sql": "SELECT e.name, e.department, a.action, i.title FROM case_evidence AS c JOIN audit_events AS a ON c.audit_event_id = a.id JOIN employees AS e ON a.actor_id = e.id JOIN incidents AS i ON a.incident_id = i.id WHERE c.status = 'confirmed';",
    "guide": [
      "SELECT",
      "JOIN / ON",
      "AS",
      "WHERE",
      "JOIN + JOIN",
      "JOIN + AS"
    ],
    "targets": [
      "case_evidence",
      "employees",
      "audit_events",
      "incidents"
    ]
  }
];
// Evidence becomes available only when the corresponding investigation begins.
// Every trial DB is seeded with unlocked tables only, not with hidden rows.
const unlockAt={employees:1,incidents:2,logins:4,access_rights:9,interviews:10,audit_events:11,case_evidence:12};
const unlockedNames=n=>names.filter(name=>unlockAt[name]<=Math.min(n+1,tasks.length));
const parts=(seed+registrySeed).split(/(?=^CREATE TABLE )/m);
const prelude=parts.shift();
const tableSeeds=parts.map(sql=>{
 const name=/^CREATE TABLE ([a-z_]+)\(/.exec(sql)?.[1];
 if(!name||!names.includes(name))throw Error('Invalid evidence seed.');
 return {name,sql};
});
if(new Set(tableSeeds.map(b=>b.name)).size!==names.length||tableSeeds.length!==names.length)throw Error('Incomplete evidence seed.');
let SQL,level=0,ready=false;
function fresh(n){
 const d=new SQL.Database();
 try{
  d.run(prelude);
  const allowed=new Set(unlockedNames(n));
  for(const block of tableSeeds)if(allowed.has(block.name))d.run(block.sql);
  for(let i=0;i<n;i++)if(tasks[i].write)d.run(tasks[i].sql);
  return d;
 }catch(e){d.close();throw e;}
}
function snapshot(d,n){return unlockedNames(n).map(name=>[name,d.exec('SELECT * FROM '+name+' ORDER BY id')[0]||null]);}
function view(d,n){const result={};for(const name of unlockedNames(n)){const r=d.exec('SELECT * FROM '+name+' ORDER BY id')[0];result[name]=r||{columns:d.exec('PRAGMA table_info('+name+')')[0].values.map(x=>x[1]),values:[]};}return result;}
function signature(d,n){return JSON.stringify([d.exec("SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name"),snapshot(d,n)]);}
function normalized(r,ordered){if(!r)return null;const rows=r.values.map(row=>JSON.stringify(row));if(!ordered)rows.sort();return JSON.stringify([r.columns.length,rows]);}
function executeOne(d,query,write){
 // The statement is executed only against a disposable, browser-local database.
 const prefix=query.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/,'');
 if(write?!/^(UPDATE|INSERT|DELETE)\b/i.test(prefix):! /^(SELECT|WITH)\b/i.test(prefix))throw Error(write?'This mission needs one UPDATE, INSERT or DELETE statement.':'This mission needs a SELECT query. Check the spelling of SELECT and try again.');
 if(!write)d.run('PRAGMA query_only=ON');
 const iterator=d.iterateStatements(query);let count=0,result=null;
 for(const stmt of iterator){
  if(++count>1)throw Error('Run one SQL statement at a time.');
  const columns=stmt.getColumnNames(),values=[];
  while(stmt.step()){
   if(values.length>=200)throw Error('Too many result rows. Narrow your query to 200 rows or fewer.');
   const row=stmt.get();if(row.some(v=>typeof v==='string'&&v.length>16384||v instanceof Uint8Array&&v.length>16384))throw Error('Result value is too large.');
   values.push(row.map(v=>v instanceof Uint8Array?'[BLOB]':v));
  }
  if(columns.length)result={columns,values};
 }
 if(!count)throw Error('Enter a SQL statement.');
 return result;
}
self.onmessage=async({data})=>{
 let d,reference;
 try{
  if(data.type==='init'){
   if(!Number.isInteger(data.level)||data.level<0||data.level>tasks.length)throw Error('Invalid mission.');
   SQL=SQL||await initSqlJs({locateFile:f=>f});level=data.level;ready=true;d=fresh(level);
   postMessage({type:'ready',mission:tasks[level]||null,journal:tasks.map(t=>t.title),tables:view(d,level),newlyUnlocked:names.filter(name=>unlockAt[name]===level+1)});return;
  }
  if(data.type!=='run'||!ready||level>=tasks.length)return;
  if(typeof data.query!=='string'||!data.query.trim()||data.query.length>10000)throw Error('Enter a SQL statement of at most 10,000 characters.');
  const task=tasks[level];d=fresh(level);reference=fresh(level);
  const prefix=data.query.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/,'');
  const writing=/^(UPDATE|INSERT|DELETE)\b/i.test(prefix);
  const result=executeOne(d,data.query,!!task.write&&writing);
  let passed,changed=0;
  if(task.write&&writing){changed=d.getRowsModified();reference.run(task.sql);passed=signature(d,level)===signature(reference,level)&&changed>0;}
  else if(task.write){passed=false;}
  else{passed=normalized(result,task.ordered)===normalized(reference.exec(task.sql)[0],task.ordered)&&signature(d,level)===signature(reference,level);}
  if(task.write&&!passed){reference.close();reference=fresh(level);}
  postMessage({type:'result',passed,result,changed,write:!!task.write&&writing,inspection:!!task.write&&!writing,tables:view(passed&&task.write?d:reference,level)});
 }catch(e){
  const original=String(e.message||e);
  const missing=/no such table:\s*(?:main\.)?([a-z_]+)/i.exec(original)?.[1]?.toLowerCase();
  const locked=missing&&names.includes(missing)&&!unlockedNames(level).includes(missing);
  postMessage({type:'error',message:locked?'The '+missing+' table is locked. Continue the investigation to unlock it.':original});
 }
 finally{if(d)d.close();if(reference)reference.close();}
};
