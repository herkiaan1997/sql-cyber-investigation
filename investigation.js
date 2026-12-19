'use strict';
const $ = id => document.getElementById(id);
const storageKey = 'sql-cyber-investigation-inside-job-study-v31-test-level';
const verdictKey = storageKey + '-verdict-v247';
const notesKey = storageKey + '-notes';
let verdictAccepted = false;
let level = 0, worker = null, timer = null, mission = null, tables = {}, selected = 'employees', busy = true, solved = false;

try {
  const n = Number(localStorage.getItem(storageKey));
  if (Number.isInteger(n) && n >= 0 && n <= 15) level = n;
  verdictAccepted = level === 15 && localStorage.getItem(verdictKey) === 'yes';
} catch (e) {}

const descriptions = {
  "employees": "Employee register: who works here and which ID belongs to each person.",
  "logins": "Login history: who tried to sign in, from where and when. success: 1 = successful, 0 = failed.",
  "access_rights": "Access permissions: who has which permission. approved: 1 = approved, 0 = unapproved.",
  "incidents": "Incident register: find reports by title or description and keep the case ID.",
  "audit_events": "Independent audit: actor_id = actual operator, account_id = account used; verified: 1 = confirmed, 0 = unconfirmed.",
  "case_evidence": "Working evidence register: this is the only table you may change during designated missions. status: draft = unverified lead, pending = registered, confirmed = accepted.",
  "interviews": "Witness statements: employee_id identifies the witness; incident_id identifies the case. Read the statement for clues."
};
const columnGuide = {
  "case_evidence": [["id","Unique working register entry ID."],["audit_event_id","Links to the original audit_events.id."],["status","draft = unverified lead; pending = registered; confirmed = accepted."]],
  "employees": [
    [
      "id",
      "Unique employee ID; primary key."
    ],
    [
      "name",
      "Employee full name."
    ],
    [
      "department",
      "Department, e.g. IT or Finance."
    ],
    [
      "status",
      "Account status; active means enabled."
    ]
  ],
  "logins": [
    [
      "id",
      "Unique login record ID."
    ],
    [
      "employee_id",
      "Account holder ID; links to employees.id."
    ],
    [
      "ip",
      "IP address; stored as text."
    ],
    [
      "success",
      "1 = successful login; 0 = failed login."
    ],
    [
      "event_time",
      "Time of login attempt (HH:MM)."
    ]
  ],
  "access_rights": [
    [
      "id",
      "Unique permission record ID."
    ],
    [
      "employee_id",
      "Employee ID; links to employees.id."
    ],
    [
      "resource",
      "Permission name, e.g. finance_admin."
    ],
    [
      "approved",
      "1 = approved permission; 0 = unapproved."
    ]
  ],
  "incidents": [
    [
      "id",
      "Unique incident (case) ID."
    ],
    [
      "title",
      "Exact title of the incident."
    ],
    [
      "status",
      "open = unresolved; resolved = closed."
    ],
    [
      "description",
      "Report text. Search for words in this description using LIKE."
    ]
  ],
  "audit_events": [
    [
      "id",
      "Unique audit event ID."
    ],
    [
      "incident_id",
      "Case ID; links to incidents.id."
    ],
    [
      "actor_id",
      "Actual operator ID when verified; links to employees.id."
    ],
    [
      "account_id",
      "ID of the account used; links to employees.id. May differ from actor_id."
    ],
    [
      "action",
      "Recorded action, stored as text."
    ],
    [
      "event_time",
      "Time of the recorded action (HH:MM)."
    ],
    [
      "verified",
      "1 = confirmed evidence; 0 = unconfirmed."
    ],
    [
      "severity",
      "Severity, e.g. critical or normal."
    ]
  ],
  "interviews": [
    [
      "id",
      "Unique interview record ID."
    ],
    [
      "incident_id",
      "Case ID; links to incidents.id."
    ],
    [
      "employee_id",
      "Witness ID; links to employees.id."
    ],
    [
      "statement",
      "What the witness said. Search this text for clues."
    ]
  ]
};

const guides = [
  [
    "SELECT",
    "Choose columns to display.",
    "SELECT name FROM employees;"
  ],
  [
    "*",
    "Return all columns (or count rows inside COUNT).",
    "SELECT * FROM access_rights;"
  ],
  [
    "FROM",
    "Choose the table to read.",
    "SELECT * FROM employees;"
  ],
  [
    "WHERE",
    "Keep only rows matching a condition.",
    "SELECT * FROM employees WHERE department = 'IT';"
  ],
  [
    "=",
    "Compare two values for equality.",
    "SELECT * FROM employees WHERE id = 1;"
  ],
  [
    "LIKE",
    "Match a text pattern.",
    "SELECT * FROM employees WHERE name LIKE '%Tamm%';"
  ],
  [
    "%",
    "In LIKE, match zero or more characters.",
    "SELECT * FROM employees WHERE name LIKE 'Mar%';"
  ],
  [
    "AND",
    "Require both conditions to be true.",
    "SELECT * FROM employees WHERE department = 'IT' AND status = 'active';"
  ],
  [
    "OR",
    "Require at least one condition to be true.",
    "SELECT * FROM employees WHERE department = 'IT' OR department = 'HR';"
  ],
  [
    "IN",
    "Match any value in a list.",
    "SELECT * FROM employees WHERE id IN (1, 2, 4);"
  ],
  [
    "JOIN / ON",
    "JOIN connects two tables. ON matches their shared IDs. Write table.column to show which table a column belongs to. Start without filters.",
    "SELECT employees.name, access_rights.resource\nFROM employees\nJOIN access_rights\nON employees.id = access_rights.employee_id;"
  ],
  [
    "AS",
    "An alias is an optional short name. The letter e means employees only because we defined it in FROM. The example gives the same result as SELECT employees.name FROM employees; without an alias. Aliases do not change the stored data.",
    "SELECT e.name FROM employees AS e;"
  ],
  [
    "JOIN + WHERE",
    "First connect the tables with ON, then use WHERE to select the records you need. ON links rows; WHERE filters results.",
    "SELECT employees.name, logins.ip\nFROM employees JOIN logins\nON employees.id = logins.employee_id\nWHERE logins.success = 0;"
  ],
  [
    "JOIN + AS",
    "Short aliases make a JOIN easier to read. Define each alias next to its table, then use it before column names. The full-name version works too.",
    "SELECT e.name, l.ip\nFROM employees AS e\nJOIN logins AS l ON e.id = l.employee_id;"
  ],
  [
    "JOIN + JOIN",
    "Add a second JOIN with its own ON. Follow the links from the graph. Use a short WHERE condition after both JOINs.",
    "SELECT e.name, i.title, w.statement\nFROM interviews AS w\nJOIN employees AS e ON w.employee_id = e.id\nJOIN incidents AS i ON w.incident_id = i.id\nWHERE w.incident_id = 1;"
  ],
  [
    "DISTINCT",
    "Remove duplicate result rows.",
    "SELECT DISTINCT department FROM employees;"
  ],
  [
    "ORDER BY",
    "Sort the result rows.",
    "SELECT * FROM employees ORDER BY name ASC;"
  ],
  [
    "ASC / DESC",
    "Ascending or descending sort order.",
    "SELECT * FROM employees ORDER BY name DESC;"
  ],
  [
    "COUNT(*)",
    "Count matching rows.",
    "SELECT COUNT(*) FROM employees;"
  ],
  [
    "SUM",
    "Add numeric values; a sum of 0/1 flags counts successful events.",
    "SELECT SUM(success) FROM logins;"
  ],
  [
    "LIMIT",
    "Return at most the requested number of rows after sorting.",
    "SELECT * FROM logins ORDER BY event_time DESC LIMIT 3;"
  ],
  [
    "GROUP BY",
    "Create one result group per value.",
    "SELECT department, COUNT(*)\nFROM employees GROUP BY department;"
  ],
  [
    "'text' / \"column\"",
    "Single quotes delimit text values; double quotes delimit identifiers. Numbers need no quotes.",
    "SELECT \"name\" FROM employees WHERE status = 'active';"
  ],
  [
    "UPDATE / SET",
    "Change a selected working register row during an UPDATE mission.",
    "UPDATE case_evidence SET status = 'confirmed' WHERE id = 99;"
  ],
  [
    "INSERT / VALUES",
    "Add a new working register row during an INSERT mission.",
    "INSERT INTO case_evidence (id,audit_event_id,status) VALUES (99,1,'pending');"
  ],
  [
    "DELETE FROM",
    "Remove selected working register rows during a DELETE mission.",
    "DELETE FROM case_evidence WHERE id = 99;"
  ]
];

const keywordSet = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'LIKE', 'IN', 'DISTINCT', 'ORDER BY', 'GROUP BY',
  'ASC', 'DESC', 'JOIN', 'ON', 'UPDATE', 'SET', 'DELETE', 'DELETE FROM',
  'INSERT', 'INSERT INTO', 'VALUES', 'AS', 'WITH', 'LIMIT'
]);
const functionSet = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
const identifierSet = new Set([
  'employees', 'logins', 'access_rights', 'incidents', 'employee_id', 'event_time',
  'audit_events', 'interviews', 'case_evidence', 'audit_event_id', 'incident_id', 'statement', 'description', 'actor_id', 'account_id', 'verified', 'severity', 'action', 'culprit_id', 'approved', 'department', 'status', 'success', 'name', 'ip', 'title', 'id'
]);
const tokenPattern = /--.*$|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|\b(?:ORDER\s+BY|GROUP\s+BY|INSERT\s+INTO|DELETE\s+FROM|SELECT|FROM|WHERE|AND|OR|DISTINCT|ASC|DESC|JOIN|ON|LIKE|IN|UPDATE|SET|DELETE|INSERT|VALUES|AS|WITH|LIMIT|COUNT|SUM|AVG|MIN|MAX)\b|\b(?:employees|logins|access_rights|incidents|audit_events|interviews|case_evidence|audit_event_id|incident_id|statement|description|actor_id|account_id|verified|severity|action|culprit_id|employee_id|event_time|approved|department|status|success|name|ip|title|id)\b|\b\d+\b|[=(),.*;]/gim;


function preference(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } }
function remember(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
let uiTheme = preference('cyberThemeV24', 'dark') === 'light' ? 'light' : 'dark';
function localize(source) {
  const s = String(source);
  return s.startsWith('Why it matters: ') ? s.slice('Why it matters: '.length) : s;
}
function setUi(el, source) {
  el.dataset.uiSource = String(source);
  const value = localize(source);
  // Scope emphasis to display prose and schema labels, never SQL or raw data.
  const pattern = el.id === 'tableDescription'
    ? /(^|[.;]\s+)([^:.;=]+:)|(=\s*)([^,;.]+?)(?=\s*[,;.]|$)/g
    : ['story', 'objective', 'why', 'schema'].includes(el.id)
      ? /(\()([^()]+)(?=\))/g
      : null;
  if (!pattern) {
    el.textContent = value;
    return;
  }
  el.replaceChildren();
  let end = 0;
  for (const match of value.matchAll(pattern)) {
    const emphasisStart = match.index + (match[1] ?? match[3]).length;
    el.append(document.createTextNode(value.slice(end, emphasisStart)));
    const emphasis = document.createElement('strong');
    emphasis.textContent = match[2] ?? match[4];
    el.append(emphasis);
    end = match.index + match[0].length;
  }
  el.append(document.createTextNode(value.slice(end)));
}
// Independent disclosures. No content is destroyed on collapse.
function updatePanelDisclosure(button) {
  const expanded=button.getAttribute('aria-expanded')==='true';
  const label=(expanded?'Collapse panel: ':'Expand panel: ')+localize(button.dataset.panelLabel);
  button.setAttribute('aria-label',label);button.title=label;
}
function setPanelExpanded(id, expanded, animate = false) {
  const panel=$(id), button=panel.querySelector(':scope > .panel-head .panel-disclosure, :scope > .progress-heading .panel-disclosure');
  const body=$(id+'Body');
  if(!button||!body)return;
  if(!expanded && body.contains(document.activeElement))button.focus();
  if (globalThis.BlackoutEffects) globalThis.BlackoutEffects.panel(body, expanded, animate);
  else body.hidden=!expanded;
  panel.classList.toggle('is-collapsed',!expanded);
  button.setAttribute('aria-expanded',String(expanded));
  updatePanelDisclosure(button);
}
for(const button of document.querySelectorAll('.panel-disclosure')){
  button.addEventListener('click',()=>setPanelExpanded(button.dataset.panel,button.getAttribute('aria-expanded')!=='true',true));
  updatePanelDisclosure(button);
}

function initializeInterface() {
  document.documentElement.lang = 'en';
  for(const button of document.querySelectorAll('.panel-disclosure'))updatePanelDisclosure(button);
  for(const el of document.querySelectorAll('[data-ui-source]')) setUi(el, el.dataset.uiSource);
  $('query').placeholder = '-- Example: SELECT * FROM employees;';
  $('notebookText').placeholder = 'Write your notes here…';
  $('progress').setAttribute('aria-label','Mission progress');
  renderProgress();
  applyTheme();
  syncHighlight();
  schemaGraph.refresh();
}
function applyTheme() {
  document.documentElement.dataset.theme = uiTheme;
  const btn = $('themeToggle');
  btn.textContent = uiTheme === 'dark' ? '☀' : '☾';
  btn.title = uiTheme === 'dark' ? 'Light theme' : 'Dark theme';
  btn.setAttribute('aria-label',btn.title);
}

function text(id, value) { setUi($(id), value); }
function message(value, kind = '') { text('message', value); $('message').className = 'message ' + kind; }
function setBusy(value) { if (!value) globalThis.BlackoutEffects?.running(false); busy = value; $('runBtn').disabled = value || solved || level === 15; $('query').readOnly = value || solved || level === 15; }
function stopWorker() { clearTimeout(timer); if (worker) { worker.terminate(); worker = null; } }
function save() { try { localStorage.setItem(storageKey, String(level)); localStorage.setItem(verdictKey, verdictAccepted ? 'yes' : 'no'); } catch (e) {} }

function renderProgress() {
  const current = Math.min(solved ? Math.max(0,level-1) : level,14);
  const completed = level === 15 && !verdictAccepted ? 14 : level;
  const wrap = $('progress');
  // Reuse nodes so keyboard focus is retained.
  if (wrap.children.length !== 15) {
    wrap.replaceChildren();
    for (let i=0;i<15;i++) {
      const segment=document.createElement('span');
      segment.tabIndex=0;
      segment.setAttribute('role','img');
      wrap.append(segment);
    }
  }
  for (let i=0;i<15;i++) {
    const segment=wrap.children[i];
    const state=i<completed?'done':i===current?'current':'pending';
    const label=localize('Mission')+' '+String(i+1).padStart(2,'0')+' — '+localize(state==='done'?'Completed':state==='current'?'Current':'Not completed');
    segment.className='progress-segment '+state;
    segment.textContent=String(i+1);
    segment.title=label;
    segment.setAttribute('aria-label',label);
    if(state==='current')segment.setAttribute('aria-current','step');else segment.removeAttribute('aria-current');
  }
}
function setNext(ready) {
  const next=$('nextBtn');
  next.disabled=!ready;
  text('nextBtn', level===15 ? (verdictAccepted?'View final report':'Submit answer') : ('Next mission'));
}

function stats() {
  text('missionNumber', String(Math.min(solved ? level : level + 1, 15)).padStart(2, '0') + ' / 15');
  const credited = level === 15 && !verdictAccepted ? 14 : level;
  renderProgress();
  text('journalCount', credited + '/15');
  schemaGraph.refresh();
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function classifyToken(token) {
  if (/^--|^\/\*/.test(token)) return 'tok-comment';
  if (/^'/.test(token)) return 'tok-string';
  if (/^\d+$/.test(token)) return 'tok-number';
  if (/^[=(),.*;]$/.test(token)) return 'tok-operator';
  const normalized = token.toUpperCase().replace(/\s+/g, ' ').trim();
  if (functionSet.has(normalized)) return 'tok-function';
  if (['WHERE','AND','OR','LIKE','IN','ON','DISTINCT','LIMIT'].includes(normalized)) return 'tok-filter';
  if (['UPDATE','SET','DELETE','DELETE FROM','INSERT','INSERT INTO','VALUES'].includes(normalized)) return 'tok-write';
  if (keywordSet.has(normalized)) return 'tok-keyword';
  if (identifierSet.has(token.toLowerCase())) return 'tok-identifier';
  return 'tok-plain';
}

function highlightSql(input) {
  if (!input) return '<span class="tok-comment">' + escapeHtml(localize('-- Example: SELECT * FROM employees;')) + '</span>';
  let html = '';
  let lastIndex = 0;
  const source = input.replace(/\r\n/g, '\n');
  source.replace(tokenPattern, (match, offset) => {
    html += escapeHtml(source.slice(lastIndex, offset));
    html += `<span class="${classifyToken(match)}">${escapeHtml(match)}</span>`;
    lastIndex = offset + match.length;
    return match;
  });
  html += escapeHtml(source.slice(lastIndex));
  if (html.endsWith('\n')) html += ' ';
  return html;
}

function syncHighlight() {
  const query = $('query');
  const view = $('queryHighlight');
  view.innerHTML = highlightSql(query.value);
  view.scrollTop = query.scrollTop;
  view.scrollLeft = query.scrollLeft;
}

// Display the actual SQL result without translation or text substitution.
function evidenceCellText(cell, value) {
  cell.textContent = value === null ? 'NULL' : String(value);
}

function table(target, data) {
  delete target.dataset.uiSource;
  target.replaceChildren();
  if (!data) { setUi(target, 'No records available.'); return; }
  const t = document.createElement('table');
  const head = t.createTHead().insertRow();
  for (const name of data.columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = name;
    head.append(th);
  }
  const body = t.createTBody();
  for (const row of data.values) {
    const tr = body.insertRow();
    for (const [i,val] of row.entries()) { const cell=tr.insertCell(); evidenceCellText(cell, val); if (['statement','description'].includes(data.columns[i]) || (typeof val==='string' && val.length>90)) cell.classList.add('evidence-text'); }
  }
  target.append(t);
  if (!data.values.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    setUi(p, '0 rows — the table exists but has no matching records.');
    target.append(p);
  }
}

function renderColumnGuide(r) {
  const panel = $('columnGuidePanel'), target = $('columnGuideRows');
  panel.hidden = !r;
  target.replaceChildren();
  if (!r) return;
  for (const [name, meaning] of columnGuide[selected] || []) {
    if (!r.columns.includes(name)) continue;
    const row = document.createElement('div');
    const key = document.createElement('code'); key.textContent = name;
    const definition = document.createElement('span'); setUi(definition, meaning);
    row.append(key, definition); target.append(row);
  }
}
function preview() {
  const r = tables[selected];
  text('schema', r ? selected + ' (' + r.columns.join(', ') + ')' : '');
  text('tableDescription', descriptions[selected] || '');
  renderColumnGuide(r);
  table($('preview'), r);
  for (const b of $('tables').children) b.setAttribute('aria-pressed', String(!schemaGraph.isOpen() && b.textContent === selected));
}

function showTables() {
  $('tables').replaceChildren();
  const available=Object.keys(tables);
  for (const name of Object.keys(descriptions)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.disabled = !Object.hasOwn(tables,name);
    if (b.disabled) {
      b.className = 'table-locked';
      b.title = 'Locked — unlocks in a later mission';
      b.setAttribute('aria-label', name+' — locked');
    } else {
      b.onclick = () => { selected = name; schemaGraph.setOpen(false); preview(); };
    }
    $('tables').append(b);
  }
  text('tableUnlockCount', available.length+' / '+Object.keys(descriptions).length+' unlocked');
  if (!Object.hasOwn(tables,selected)) selected = available[0] || 'employees';
  preview();
}

function showGuide() {
  const g = $('guide');
  g.replaceChildren();
  const groups = {'SELECT':'01 · Reading data','WHERE':'02 · Filtering data','JOIN / ON':'03 · Joining tables','DISTINCT':'04 · Extra reading tools','UPDATE / SET':'05 · Evidence register (write missions)'};
  for (const [word, meaning, example] of guides) {
    if (groups[word]) {
      const heading = document.createElement('h3');
      heading.className = 'guide-group-heading';
      setUi(heading, groups[word]);
      g.append(heading);
    }
    const d = document.createElement('details');
    const s = document.createElement('summary');
    const c = document.createElement('code');
    c.innerHTML = highlightSql(word);
    const label = document.createElement('span');
    setUi(label, meaning);
    s.append(c, ' — ', label);
    d.append(s);
    const p = document.createElement('pre');
    p.innerHTML = highlightSql(example);
    d.append(p);
    const copy = document.createElement('button');
    copy.type = 'button'; copy.className = 'guide-copy'; setUi(copy, 'Copy example');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(example); setUi(copy,'Copied'); }
      catch (_) { const range=document.createRange(); range.selectNodeContents(p); const selection=window.getSelection(); if(selection){selection.removeAllRanges();selection.addRange(range);} setUi(copy,'Press Ctrl+C to copy'); }
    };
    d.append(copy);
    if (level < 15 && mission?.guide.includes(word)) {
      d.classList.add('active');
      const marker = document.createElement('span');
      marker.className = 'guide-relevant';
      setUi(marker, 'Useful for this mission');
      s.append(marker);
    }
    g.append(d);
  }
}

function journal(titles) {
  $('journal').replaceChildren();
  const credited = level === 15 && !verdictAccepted ? 14 : level;
  titles.forEach((title, index) => {
    const li = document.createElement('li');
    setUi(li, (index < credited ? '✓ ' : index === credited ? '→ ' : '') + title);
    li.className = index < credited ? 'done' : index === credited ? 'current' : '';
    $('journal').append(li);
  });
}

function resetBriefCards() {
  setPanelExpanded('missionStoryCard', true);
  setPanelExpanded('missionAssignmentCard', true);
  setPanelExpanded('missionWhyCard', false);
}

function renderMission() {
  resetBriefCards();
  stats();
  if (level === 15 && !verdictAccepted) {
    text('missionTag', '07:15 · FINAL REPORT');
    text('missionTitle', 'Final accusation pending');
    text('story', '“Your SQL report is ready. Now tell me who was actually behind the sabotage. Give me the full name; do not accuse somebody merely because their account was used.”');
    text('objective', 'Submit the saboteur’s full name to close the case.');
    text('why', 'The verified operator, not the compromised account owner, is the person we are looking for.');

    $('hintBtn').disabled = true;
    $('hintText').hidden = true; $('solutionBtn').hidden = true; $('solution').hidden = true;
    $('query').readOnly = true;
    setNext(true);
    if ($('results').querySelector('table')) message('✓ Final evidence found. Review the query results, then submit your answer.', 'success');
    else message('SQL report ready. Submit your final accusation.', 'attention');
    return;
  }
  if (level === 15) {
    text('missionTag', 'CASE CLOSED · 07:15');
    text('missionTitle', 'Investigation complete');
    text('story', "“The board reviewed your evidence. Adrian Mets used Kevin Kask’s account to conceal an unauthorized payment and attempted to erase the audit. The independent badge and terminal records proved his responsibility; he admitted it during the investigation. HR dismissed him after review. Kevin was cleared, the recovery team restored the system, and you earned a bonus and promotion to senior incident analyst.”");
    text('objective', 'All fifteen missions completed.');
    text('why', 'You identified the real insider, protected an innocent colleague and connected the evidence while preserving the original evidence records.');

    $('hintBtn').disabled = true;
    $('query').readOnly = true;
    message('Case closed. Restart the investigation to play again.', 'success');
    setNext(true);
    return;
  }
  text('missionTag', mission.tag);
  text('missionTitle', mission.title);
  text('story', mission.story);
  text('objective', mission.objective);
  text('why', mission.why);

  $('hintBtn').disabled = false;
  $('query').disabled = false;
  setNext(false);
  message(level===0?'The investigation begins! Read the mission brief, find the clues and write your first SQL query.':'Read the new mission, find the clues and write your SQL query.', 'attention');
}

function errorState(msg) {
  if ($('runBtn').dataset.running === 'true') globalThis.BlackoutEffects?.play('error');
  globalThis.BlackoutEffects?.running(false);
  stopWorker();
  setBusy(true);

  $('hintBtn').disabled = true;
  $('solutionBtn').disabled = true;
  $('useExample').disabled = true;
  $('reconnectBtn').hidden = false;
  message(msg + ' Your completed missions are preserved. Reconnect to continue.', 'error');
}

function start(draft = '', keepResults = false, enteringMission = false) {
  globalThis.BlackoutEffects?.running(false);
  stopWorker();
  solved = false;
  mission = null;
  tables = {};
  selected = 'employees';
  stats();
  setNext(false);
  $('hintBtn').disabled = true;
  text('hintBtn', 'Reveal hint');
  $('hintText').hidden = true;
  $('solutionBtn').hidden = true;
  text('solutionBtn', 'Show worked example');
  $('solution').hidden = true;
  $('solutionText').replaceChildren();
  $('query').value = draft;
  $('query').disabled = false;
  $('reconnectBtn').hidden = true;
  syncHighlight();
  $('tables').replaceChildren();
  text('tableUnlockCount','0 / '+Object.keys(descriptions).length+' unlocked');
  delete $('preview').dataset.uiSource;
  $('preview').replaceChildren();
  text('schema', '');
  text('tableDescription', '');
  renderColumnGuide(null);
  if (!keepResults) {
    text('results', 'Run a query to uncover evidence.');
    text('rowCount', 'No query yet');
  }

  setBusy(true);
  message('Connecting to the training database…', 'notice');
  showGuide();
  text('missionTitle', 'Connecting to dispatch…');
  text('story', 'Opening the incident database.');
  text('objective', 'Loading…');
  text('why', '');
  text('missionTag', 'INCOMING BRIEF');

  let current;
  try { current = new Worker('investigation-worker.js?v=v31-test2'); }
  catch (e) { errorState('SQL engine could not start.'); return; }
  worker = current;

  current.onerror = () => { if (worker === current) errorState('SQL engine could not start.'); };
  current.onmessage = ({ data }) => {
    if (worker !== current) return;
    clearTimeout(timer);

    if (data.type === 'error') {
      if (!mission) { errorState(data.message); return; }
      setBusy(false);
      globalThis.BlackoutEffects?.play('error');
      if ($('results').querySelector('table')) {
        message('SQL error (previous results kept): ' + data.message, 'error');
      } else {
        text('results', 'No changes saved.');
        text('rowCount', 'SQL error');
        message('SQL error: ' + data.message, 'error');
      }
      return;
    }

    if (data.type === 'ready') {
      mission = data.mission;
      tables = data.tables;
      selected = data.newlyUnlocked?.[0] || mission?.targets?.find(name=>Object.hasOwn(tables,name)) || 'employees';
      showTables();
      journal(data.journal);
      renderMission();
      if (enteringMission) {
        globalThis.BlackoutEffects?.mission();
        globalThis.BlackoutEffects?.play(data.newlyUnlocked?.length ? 'unlock' : 'mission');
      }
      if (keepResults && level < 15 && $('results').querySelector('table')) {
        message('Previous query results retained. Read the new assignment, then edit and run your next SQL query.', 'attention');
      }
      showGuide();

      $('reconnectBtn').hidden = true;
      setBusy(false);
      syncHighlight();
      return;
    }

    if (data.type !== 'result') return;

    setPanelExpanded('step021', true);
    tables = data.tables;
    showTables();
    delete $('results').dataset.uiSource;
    $('results').replaceChildren();
    if (data.result) {
      table($('results'), data.result);
      text('rowCount', data.result.values.length + ' rows');
    } else {
      const p = document.createElement('p');
      p.className = 'empty';
      setUi(p, data.write
        ? (data.passed ? 'Change saved to the working evidence register.' : data.changed + ' row changes attempted. The trial was discarded; original evidence preserved.')
        : 'No result set returned.');
      $('results').append(p);
      text('rowCount', data.write ? 'Database change' : 'No rows');
      if(data.write && tables.case_evidence) { selected='case_evidence'; preview(); table($('results'),tables.case_evidence); }
    }

    if (data.passed) {
      globalThis.BlackoutEffects?.play('success');
      solved = true;
      level++;
      save();
      stats();
      message('✓ ' + mission.success, 'success');
      setNext(true);
      $('hintBtn').disabled = true;
      $('query').readOnly = true;
      for (const button of [$('solutionBtn'), $('useExample')]) button.disabled = true;
      const item = $('journal').children[level - 1];
      if (item && level < 15) {
        item.className = 'done';
        setUi(item, '✓ ' + mission.title);
      }
      if (level === 15) { renderMission(); }
    } else if (data.inspection) {
      message('Inspection successful. Now make the requested change in the working evidence register.', 'attention');
    } else {
      globalThis.BlackoutEffects?.play('error');
      message(
        data.write
          ? 'SQL ran, but the resulting database does not match the assignment. Your trial changes were discarded. Try a more precise statement.'
          : 'The query ran, but the result does not match the assignment. Check the columns and conditions. Use Reveal hint if needed, then try again.',
        'error'
      );
    }
    setBusy(false);
  };

  $('solutionBtn').disabled = false;
  $('useExample').disabled = false;
  timer = setTimeout(() => errorState('Database startup timed out.'), 15000);
  try { current.postMessage({ type: 'init', level }); } catch (e) { errorState('Could not connect to the database.'); }
}

function run() {
  if (busy || solved || !worker || level === 15) return;
  const query = $('query').value.trim();
  if (!query) {
    globalThis.BlackoutEffects?.play('error');
    message('Type a SQL statement first.', 'error');
    $('query').focus();
    return;
  }
  setBusy(true);
  globalThis.BlackoutEffects?.running(true);
  message('Running SQL against the training database…', 'notice');
  timer = setTimeout(() => errorState('Query exceeded the five-second time limit. No changes were saved.'), 5000);
  try { worker.postMessage({ type: 'run', query }); } catch (e) { errorState('Could not send query.'); }
}

$('runBtn').onclick = run;
$('reconnectBtn').onclick = () => { start($('query').value, true); };
$('nextBtn').onclick = () => { if ($('nextBtn').disabled || busy) return; if (level === 15) openFinalDialog(); else if (solved) start($('query').value, true, true); };
const restartDialog = $('restartConfirm');
$('restartBtn').onclick = () => {
  if (restartDialog.open) return;
  restartDialog.returnValue = 'cancel';
  restartDialog.showModal();
};
restartDialog.addEventListener('cancel', () => { restartDialog.returnValue = 'cancel'; });
restartDialog.addEventListener('close', () => {
  if (restartDialog.returnValue !== 'yes') return;
  globalThis.BlackoutEffects?.play('restart');
  level = 0; verdictAccepted = false;
  $('accusedName').value = ''; $('accusationFeedback').hidden = true;
  notes.value = '';
  saveNotes();
  save();
  start();
  $('schemaReset').onclick();
  schemaGraph.setOpen(false);
});
$('hintBtn').onclick = () => {
  if (!mission) return;
  const hidden = $('hintText').hidden;
  $('hintText').hidden = !hidden;
  text('hintText', mission.hint);
  text('hintBtn', hidden ? 'Hide hint' : 'Reveal hint');
  $('solutionBtn').hidden = !hidden;
  if (!hidden) {
    $('solution').hidden = true;
    text('solutionBtn', 'Show worked example');
  }
};
const solutionDialog = $('solutionConfirm');
let confirmationMission = null;
$('solutionBtn').onclick = () => {
  if (!mission || solved || busy || level === 15) return;
  if (!$('solution').hidden) {
    $('solution').hidden = true;
    text('solutionBtn', 'Show worked example');
    return;
  }
  confirmationMission = mission;
  solutionDialog.returnValue = 'cancel';
  solutionDialog.showModal();
};
solutionDialog.addEventListener('close', () => {
  if (solutionDialog.returnValue === 'yes' && mission === confirmationMission && mission && !solved && !busy && level < 15) {
    $('solutionText').innerHTML = highlightSql(mission.sql);
    $('solution').hidden = false;
    text('solutionBtn', 'Hide worked example');
  }
  confirmationMission = null;
});
$('useExample').onclick = () => {
  if (mission && !solved && !busy) {
    $('query').value = mission.sql;
    syncHighlight();
    $('query').focus();
  }
};
$('query').addEventListener('input', syncHighlight);
$('query').addEventListener('scroll', () => {
  $('queryHighlight').scrollTop = $('query').scrollTop;
  $('queryHighlight').scrollLeft = $('query').scrollLeft;
});
$('query').addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    run();
  }
});

$('themeToggle').onclick = () => { uiTheme = uiTheme === 'dark' ? 'light' : 'dark'; remember('cyberThemeV24', uiTheme); if (globalThis.BlackoutEffects) globalThis.BlackoutEffects.theme(applyTheme); else applyTheme(); };
function verifiedName() {
  const audit = tables.audit_events, staff = tables.employees;
  const register=tables.case_evidence;
  if (!audit || !staff || !register) return null;
  const accepted=new Set(register.values.filter(r=>r[register.columns.indexOf('status')]==='confirmed').map(r=>r[register.columns.indexOf('audit_event_id')]));
  const field = (r,k) => r[audit.columns.indexOf(k)];
  const ids = new Set(audit.values.filter(r => accepted.has(field(r,'id')) && field(r,'incident_id')===12 && field(r,'account_id')===3 && field(r,'verified')===1 && field(r,'action')==='payment_override').map(r => field(r,'actor_id')));
  if (ids.size !== 1) return null;
  const employee = staff.values.find(r => ids.has(r[staff.columns.indexOf('id')]));
  return employee ? String(employee[staff.columns.indexOf('name')]) : null;
}
function normalizeName(name) { return name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase(); }
function openFinalDialog() {
  if (level !== 15 || !verifiedName()) { message('Final report is not ready. Reconnect to load the evidence.', 'error'); return; }
  if (verdictAccepted) {
    $('verdictName').textContent = verifiedName();
    setUi($('verdictStory'), $('story').dataset.uiSource);
    if (!$('verdictDialog').open) $('verdictDialog').showModal();
  } else {
    $('accusationFeedback').hidden = true;
    if (!$('accusationDialog').open) $('accusationDialog').showModal();
  }
}
$('accusationForm').addEventListener('submit', event => {
  event.preventDefault();
  if (level !== 15 || verdictAccepted || !$('accusationDialog').open) return;
  const expected = verifiedName(), entered = normalizeName($('accusedName').value);
  if (!expected) return;
  if (entered !== normalizeName(expected)) {
    globalThis.BlackoutEffects?.play('error');
    text('accusationFeedback', entered ? 'Not quite. Check the verified audit and employee register, then try again.' : 'Enter a first and last name.');
    $('accusationFeedback').hidden = false;
    return;
  }
  globalThis.BlackoutEffects?.play('complete');
  verdictAccepted = true; save();
  const last = $('journal').children[14];
  if (last) { last.className = 'done'; setUi(last, '✓ '+"The final chain of evidence"); }
  $('accusationDialog').close(); renderMission(); openFinalDialog();
});
$('reviewEvidence').onclick = () => $('accusationDialog').close();
$('closeVerdict').onclick = () => $('verdictDialog').close();
const notes = $('notebookText');
try { notes.value = (localStorage.getItem(notesKey) || '').slice(0,20000); }
catch (_) { text('notesStatus','Notes could not be saved in this browser.'); }
function updateNotesCount() { $('notesCount').textContent = notes.value.length + ' / 20000'; }
function saveNotes() {
  updateNotesCount();
  try { localStorage.setItem(notesKey, notes.value); text('notesStatus','Saved locally'); }
  catch (_) { text('notesStatus','Notes could not be saved in this browser.'); }
}
notes.addEventListener('input',saveNotes);
$('clearNotes').onclick = () => { if (confirm(localize('Delete all notebook entries?'))) { notes.value = ''; saveNotes(); notes.focus(); } };
updateNotesCount();
/* Schema-only graph: never reads or modifies player records. */
const schemaGraph = (() => {
  const schema = {"columns": {"employees": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "name", "type": "TEXT", "pk": false}, {"name": "department", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}], "logins": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "ip", "type": "TEXT", "pk": false}, {"name": "success", "type": "INTEGER", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}], "access_rights": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "resource", "type": "TEXT", "pk": false}, {"name": "approved", "type": "INTEGER", "pk": false}], "incidents": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "title", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}, {"name": "description", "type": "TEXT", "pk": false}], "audit_events": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "actor_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "account_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "action", "type": "TEXT", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}, {"name": "verified", "type": "INTEGER", "pk": false}, {"name": "severity", "type": "TEXT", "pk": false}], "interviews": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "statement", "type": "TEXT", "pk": false}], "case_evidence": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "audit_event_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "status", "type": "TEXT", "pk": false}]}, "links": [{"table": "logins", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "access_rights", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "account_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "actor_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}, {"table": "case_evidence", "column": "audit_event_id", "target": "audit_events", "targetColumn": "id", "declared": true}]};
  const targets = [["employees"], ["incidents"], ["incidents"], ["logins"], ["logins"], ["employees"], ["employees", "logins"], ["logins"], ["employees", "access_rights"], ["employees", "interviews"], ["audit_events", "incidents"], ["case_evidence", "audit_events"], ["case_evidence", "audit_events"], ["case_evidence", "audit_events"], ["case_evidence", "employees", "audit_events", "incidents"]];
  const defaults = {employees:[360,24],logins:[18,24],access_rights:[18,345],incidents:[702,24],audit_events:[360,345],interviews:[702,345],case_evidence:[702,536]};
  const W=960,H=678,CW=240,HEADER=34,RH=27;
  const ns='http://www.w3.org/2000/svg';
  const svg=$('schemaSvg'), viewport=$('schemaViewport');
  const nodeLayer=document.createElementNS(ns,'g'), edgeLayer=document.createElementNS(ns,'g');
  svg.append(edgeLayer,nodeLayer);
  let positions=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,v.slice()]));
  let open=false,zoom=1,drag=null,pan=null,wheelDelta=0;
  let centerX=W/2,centerY=H/2,view=null;
  const nodes=new Map(),edges=[];
  function element(tag,attrs={},parent){
    const e=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,String(v));
    if(parent) parent.append(e);
    return e;
  }
  function label(parent,x,y,content,cls){
    const e=element('text',{x,y,class:cls},parent);e.textContent=content;return e;
  }
  // Use vector dots rather than a subpixel CSS radial gradient: browser zoom
  // must not make the entire grid disappear. Keep the pattern behind all nodes.
  const defs=element('defs',{},null);
  const pattern=element('pattern',{id:'schemaDotPattern',width:18,height:18,patternUnits:'userSpaceOnUse'},defs);
  element('circle',{cx:9,cy:9,r:1.5,class:'schema-grid-dot'},pattern);
  const grid=element('rect',{x:0,y:0,width:W,height:H,fill:'url(#schemaDotPattern)','aria-hidden':'true'},null);
  svg.insertBefore(defs,edgeLayer);svg.insertBefore(grid,edgeLayer);
  const isUnlocked=n=>Object.hasOwn(tables,n);
  const height=n=>isUnlocked(n)?HEADER+schema.columns[n].length*RH+8:HEADER+2;
  function anchor(n,col,side){
    const i=schema.columns[n].findIndex(c=>c.name===col),p=positions[n];
    return [p[0]+(side==='right'?CW:0),p[1]+HEADER+(i+.5)*RH];
  }
  for(const link of schema.links){
    const g=element('g',{class:'schema-edge'+(link.declared?' declared':' logical')},edgeLayer);
    const path=element('path',{fill:'none'},g),a=element('circle',{r:3.5},g),b=element('circle',{r:3.5},g);
    const title=element('title',{},g);
    title.textContent=`${link.table}.${link.column} → ${link.target}.${link.targetColumn}`;
    edges.push({link,g,path,a,b});
  }
  function move(name,x,y){
    // Table positions follow the pointer in world coordinates, not the
    // original 960 x 640 layout. The reset button restores the defaults.
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    positions[name]=[x,y];
    draw();
  }
  function coords(event){
    const m=svg.getScreenCTM();if(!m)return null;
    const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(m.inverse());
  }
  for(const [name,columns] of Object.entries(schema.columns)){
    const g=element('g',{class:'schema-node',tabindex:'0',role:'group','aria-label':name},nodeLayer);
    const bg=element('rect',{width:CW,height:height(name),rx:8,class:'schema-node-bg'},g);
    const head=element('rect',{width:CW-2,height:HEADER-1,x:1,y:1,rx:7,class:'schema-node-head'},g);
    label(g,11,22,name,'schema-table-name');
    const flag=label(g,CW-10,22,'','schema-node-flag');flag.setAttribute('text-anchor','end');
    const rows=element('g',{class:'schema-node-rows'},g);
    columns.forEach((c,i)=>{
      const y=HEADER+i*RH;
      element('line',{x1:1,y1:y,x2:CW-1,y2:y,class:'schema-row-line'},rows);
      label(rows,11,y+18,c.name,'schema-col-name');
      const type=label(rows,185,y+18,c.type,'schema-col-type');type.setAttribute('text-anchor','end');
      const key=label(rows,CW-10,y+18,c.pk?'PK':(c.ref||''),'schema-col-key');key.setAttribute('text-anchor','end');
    });
    g.addEventListener('pointerdown',event=>{
      if(event.button!==0||drag)return;
      const p=coords(event);if(!p||p.y-positions[name][1]>HEADER)return;
      event.preventDefault();g.focus();
      drag={name,id:event.pointerId,dx:p.x-positions[name][0],dy:p.y-positions[name][1]};
      g.setPointerCapture(event.pointerId);g.classList.add('dragging');
    });
    g.addEventListener('pointermove',event=>{
      if(!drag||drag.id!==event.pointerId||drag.name!==name)return;
      const p=coords(event);if(p)move(name,p.x-drag.dx,p.y-drag.dy);
    });
    const end=event=>{if(drag?.id===event.pointerId&&drag.name===name){drag=null;g.classList.remove('dragging');}};
    for(const e of ['pointerup','pointercancel','lostpointercapture'])g.addEventListener(e,end);
    g.addEventListener('keydown',event=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if(!delta)return;event.preventDefault();const step=event.shiftKey?30:10;
      move(name,positions[name][0]+delta[0]*step,positions[name][1]+delta[1]*step);
    });
    nodes.set(name,{g,flag,bg,rows});
  }
  function draw(){
    for(const [name,{g}] of nodes)g.setAttribute('transform',`translate(${positions[name].join(' ')})`);
    for(const [i,{link,path,a,b}] of edges.entries()){
      const right=positions[link.table][0]>=positions[link.target][0];
      const from=anchor(link.target,link.targetColumn,right?'right':'left');
      const to=anchor(link.table,link.column,right?'left':'right');
      const mid=(from[0]+to[0])/2+(i-2)*5;
      path.setAttribute('d',`M ${from[0]} ${from[1]} H ${mid} V ${to[1]} H ${to[0]}`);
      for(const [e,p] of [[a,from],[b,to]]){e.setAttribute('cx',p[0]);e.setAttribute('cy',p[1]);}
    }
  }
  // The canvas always fills the viewport. The SVG viewBox acts as a camera:
  // panning can work at every zoom, including when all seven tables fit.
  function dimensions(z=zoom){
    const width=viewport.clientWidth;
    if(width<=0)return null;
    const height=Math.min(618,Math.max(180,Math.round(width*H/W)));
    const fit=Math.min(width/W,height/H);
    return {width,height,w:width/(fit*z),h:height/(fit*z)};
  }
  function resize(){
    if(!open)return;
    const d=dimensions();if(!d)return;
    // Keep every moved table reachable by extending the camera's pan range.
    const minX=Math.min(0,...Object.values(positions).map(p=>p[0]));
    const minY=Math.min(0,...Object.values(positions).map(p=>p[1]));
    const maxX=Math.max(W,...Object.values(positions).map(p=>p[0]+CW));
    const maxY=Math.max(H,...Object.entries(positions).map(([name,p])=>p[1]+height(name)));
    centerX=Math.max(minX,Math.min(maxX,centerX));
    centerY=Math.max(minY,Math.min(maxY,centerY));
    view={x:centerX-d.w/2,y:centerY-d.h/2,w:d.w,h:d.h};
    svg.style.width=d.width+'px';svg.style.height=d.height+'px';
    svg.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));
    // Expand the vector pattern to cover the full camera, not only the tables.
    grid.setAttribute('x',view.x);grid.setAttribute('y',view.y);
    grid.setAttribute('width',view.w);grid.setAttribute('height',view.h);
    $('schemaZoomValue').textContent=Math.round(zoom*100)+'%';
    $('schemaZoomOut').disabled=zoom<=.75;
    $('schemaZoomIn').disabled=zoom>=2;
    viewport.classList.add('can-pan');
  }
  function changeZoom(next,x,y){
    if(!open||!view||drag||pan)return;
    next=Math.min(2,Math.max(.75,next));
    if(next===zoom)return;
    const r=svg.getBoundingClientRect(),d=dimensions(next);
    if(!r.width||!r.height||!d)return;
    const u=x==null ? .5:Math.max(0,Math.min(1,(x-r.left)/r.width));
    const v=y==null ? .5:Math.max(0,Math.min(1,(y-r.top)/r.height));
    const wx=view.x+u*view.w,wy=view.y+v*view.h;
    centerX=wx+(.5-u)*d.w;centerY=wy+(.5-v)*d.h;
    zoom=next;resize();
  }
  viewport.addEventListener('pointerdown',event=>{
    if(event.defaultPrevented||event.button!==0||event.pointerType==='touch'||drag||pan||!open||!view)return;
    const r=svg.getBoundingClientRect();
    if(!r.width||!r.height||event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)return;
    event.preventDefault();
    pan={id:event.pointerId,x:event.clientX,y:event.clientY,cx:centerX,cy:centerY,sx:view.w/r.width,sy:view.h/r.height};
    viewport.focus({preventScroll:true});
    viewport.setPointerCapture(event.pointerId);viewport.classList.add('is-panning');
  });
  viewport.addEventListener('pointermove',event=>{
    if(!pan||pan.id!==event.pointerId)return;
    centerX=pan.cx+(pan.x-event.clientX)*pan.sx;
    centerY=pan.cy+(pan.y-event.clientY)*pan.sy;
    resize();
  });
  // Keyboard panning is separate from the arrow-key movement of focused tables.
  viewport.addEventListener('keydown',event=>{
    if(event.target!==viewport||!view||drag||pan)return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!delta)return;
    event.preventDefault();const step=event.shiftKey?90:30;
    centerX+=delta[0]*step;centerY+=delta[1]*step;resize();
  });
  const endPan=event=>{if(pan?.id===event.pointerId){pan=null;viewport.classList.remove('is-panning');}};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(name,endPan);
  // Plain wheel zooms only this graph. Ctrl/Command+wheel remains browser zoom.
  viewport.addEventListener('wheel',event=>{
    if(!open||event.ctrlKey||event.metaKey||!event.deltaY)return;
    event.preventDefault();
    if(drag||pan)return;
    const unit=event.deltaMode===1?16:event.deltaMode===2?viewport.clientHeight:1;
    const delta=event.deltaY*unit;
    if(Math.sign(delta)!==Math.sign(wheelDelta))wheelDelta=0;
    wheelDelta+=delta;
    if(Math.abs(wheelDelta)<60)return;
    changeZoom(zoom-Math.sign(wheelDelta)*.25,event.clientX,event.clientY);
    wheelDelta=0;
  },{passive:false});
  viewport.addEventListener('pointerleave',()=>{wheelDelta=0;});
  function refresh(){
    const index=solved&&level<15?Math.max(0,level-1):level;
    const active=new Set(level===15?(verdictAccepted?[]:['employees','audit_events','incidents','case_evidence']):targets[index]||[]);
    for(const [name,{g,flag,bg,rows}] of nodes){
      const unlocked=isUnlocked(name);
      g.classList.toggle('locked',!unlocked);
      g.classList.toggle('relevant',unlocked&&active.has(name));
      rows.style.display=unlocked?'':'none';
      bg.setAttribute('height',height(name));
      flag.textContent=unlocked?(active.has(name)?localize('Relevant'):''):localize('Locked');
      g.setAttribute('aria-label',name+(unlocked?(active.has(name)?' — '+localize('Relevant'):''):' — '+localize('Locked'))+'. '+localize('Use arrow keys to move.'));
    }
    for(const {link,g} of edges){
      const visible=isUnlocked(link.table)&&isUnlocked(link.target);
      g.style.display=visible?'':'none';
      g.classList.toggle('relevant',visible&&active.has(link.table)&&active.has(link.target));
    }
    $('schemaGraphMission').textContent=level===15?localize(verdictAccepted?'Case closed':'Final accusation'):localize('Mission')+' '+String(index+1).padStart(2,'0');
    viewport.setAttribute('aria-label',localize('Database relationship diagram'));
    for(const [id,key] of [['schemaZoomIn','Zoom in'],['schemaZoomOut','Zoom out']]){ $(id).setAttribute('aria-label',localize(key));$(id).title=localize(key); }
    $('schemaToggle').setAttribute('aria-pressed',String(open));
    text('schemaToggle',open?'Table View':'Graph View');
    $('schemaToggle').setAttribute('title',localize(open?'Table View':'Graph View'));
  }
  function setOpen(value){
    open=!!value;
    $('schemaGraph').hidden=!open;$('schemaTableContent').hidden=open;
    for(const b of $('tables').children)b.setAttribute('aria-pressed',String(!open&&b.textContent===selected));
    refresh();resize();
  }
  $('schemaToggle').onclick=()=>setOpen(!open);
  $('schemaZoomIn').onclick=()=>{changeZoom(zoom+.25);};
  $('schemaZoomOut').onclick=()=>{changeZoom(zoom-.25);};
  $('schemaReset').onclick=()=>{
    positions=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,v.slice()]));zoom=1;wheelDelta=0;centerX=W/2;centerY=H/2;draw();resize();
  };
  if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(viewport);
  else window.addEventListener('resize',resize);
  draw();refresh();
  return {refresh,setOpen,isOpen:()=>open};
})();

initializeInterface();
globalThis.BlackoutEffects?.init();
start();
