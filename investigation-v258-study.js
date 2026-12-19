'use strict';
const $ = id => document.getElementById(id);
const storageKey = 'sql-cyber-investigation-inside-job-study-v2-level';
const verdictKey = storageKey + '-verdict-v247';
const notesKey = storageKey + '-notes';
let verdictAccepted = false;
let level = 0, worker = null, timer = null, mission = null, tables = {}, selected = 'employees', busy = true, solved = false;

try {
  const n = Number(localStorage.getItem(storageKey));
  if (Number.isInteger(n) && n >= 0 && n <= 10) level = n;
  verdictAccepted = level === 10 && localStorage.getItem(verdictKey) === 'yes';
} catch (e) {}

const descriptions = {
  "employees": "Employee register: who works here and which ID belongs to each person.",
  "logins": "Login history: who tried to sign in, from where and when. success: 1 = successful, 0 = failed.",
  "access_rights": "Access permissions: who has which permission. approved: 1 = approved, 0 = unapproved.",
  "incidents": "Incident register: find reports by title or description and keep the case ID.",
  "audit_events": "Independent audit: actor_id = actual operator, account_id = account used; verified: 1 = confirmed, 0 = unconfirmed.",
  "interviews": "Witness statements: employee_id identifies the witness; incident_id identifies the case. Read the statement for clues."
};
const columnGuide = {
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
    "CRUD theory only: change existing rows; disabled in this read-only case.",
    "UPDATE employees SET status = 'blocked' WHERE id = 1;"
  ],
  [
    "INSERT / VALUES",
    "CRUD theory only: create a row; disabled in this read-only case.",
    "INSERT INTO employees (id,name,department,status) VALUES (99,'Example','IT','active');"
  ],
  [
    "DELETE FROM",
    "CRUD theory only: remove selected rows; disabled in this read-only case.",
    "DELETE FROM employees WHERE id = 99;"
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
  'audit_events', 'interviews', 'incident_id', 'statement', 'description', 'actor_id', 'account_id', 'verified', 'severity', 'action', 'culprit_id', 'approved', 'department', 'status', 'success', 'name', 'ip', 'title', 'id'
]);
const tokenPattern = /--.*$|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|\b(?:ORDER\s+BY|GROUP\s+BY|INSERT\s+INTO|DELETE\s+FROM|SELECT|FROM|WHERE|AND|OR|DISTINCT|ASC|DESC|JOIN|ON|LIKE|IN|UPDATE|SET|DELETE|INSERT|VALUES|AS|WITH|LIMIT|COUNT|SUM|AVG|MIN|MAX)\b|\b(?:employees|logins|access_rights|incidents|audit_events|interviews|incident_id|statement|description|actor_id|account_id|verified|severity|action|culprit_id|employee_id|event_time|approved|department|status|success|name|ip|title|id)\b|\b\d+\b|[=(),.*;]/gim;


function preference(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } }
function remember(key, value) { try { localStorage.setItem(key, value); } catch (_) {} }
let uiTheme = preference('cyberThemeV24', 'dark') === 'light' ? 'light' : 'dark';
function localize(source) {
  const s = String(source);
  return s.startsWith('Why it matters: ') ? s.slice('Why it matters: '.length) : s;
}
function setUi(el, source) {
  el.dataset.uiSource = String(source);
  el.textContent = localize(source);
}
// Five independent disclosures. No content is destroyed on collapse.
function updatePanelDisclosure(button) {
  const expanded=button.getAttribute('aria-expanded')==='true';
  const label=(expanded?'Collapse panel: ':'Expand panel: ')+localize(button.dataset.panelLabel);
  button.setAttribute('aria-label',label);button.title=label;
}
function setPanelExpanded(id, expanded) {
  const panel=$(id), button=panel.querySelector(':scope > .panel-head .panel-disclosure, :scope > .progress-heading .panel-disclosure');
  const body=$(id+'Body');
  if(!button||!body)return;
  if(!expanded && body.contains(document.activeElement))button.focus();
  body.hidden=!expanded;
  panel.classList.toggle('is-collapsed',!expanded);
  button.setAttribute('aria-expanded',String(expanded));
  updatePanelDisclosure(button);
}
for(const button of document.querySelectorAll('.panel-disclosure')){
  button.addEventListener('click',()=>setPanelExpanded(button.dataset.panel,button.getAttribute('aria-expanded')!=='true'));
  updatePanelDisclosure(button);
}

function initializeInterface() {
  document.documentElement.lang = 'en';
  for(const button of document.querySelectorAll('.panel-disclosure'))updatePanelDisclosure(button);
  for(const el of document.querySelectorAll('[data-ui-source]')) el.textContent = localize(el.dataset.uiSource);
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
function setBusy(value) { busy = value; $('runBtn').disabled = value || solved || level === 10; $('query').readOnly = value || solved || level === 10; }
function stopWorker() { clearTimeout(timer); if (worker) { worker.terminate(); worker = null; } }
function save() { try { localStorage.setItem(storageKey, String(level)); localStorage.setItem(verdictKey, verdictAccepted ? 'yes' : 'no'); } catch (e) {} }

function renderProgress() {
  const current = Math.min(solved ? Math.max(0,level-1) : level,9);
  const completed = level === 10 && !verdictAccepted ? 9 : level;
  const wrap = $('progress');
  // Reuse nodes so keyboard focus is retained.
  if (wrap.children.length !== 10) {
    wrap.replaceChildren();
    for (let i=0;i<10;i++) {
      const segment=document.createElement('span');
      segment.tabIndex=0;
      segment.setAttribute('role','img');
      wrap.append(segment);
    }
  }
  for (let i=0;i<10;i++) {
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
  text('nextBtn', level===10 ? (verdictAccepted?'View final report':'Submit answer') : (level===9&&!solved?'Submit answer':'Next mission'));
}

function stats() {
  text('missionNumber', String(Math.min(solved ? level : level + 1, 10)).padStart(2, '0') + ' / 10');
  const credited = level === 10 && !verdictAccepted ? 9 : level;
  renderProgress();
  text('journalCount', credited + '/10');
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
  for (const name of Object.keys(tables)) {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => { selected = name; schemaGraph.setOpen(false); preview(); };
    $('tables').append(b);
  }
  if (!tables[selected]) selected = Object.keys(tables)[0] || 'employees';
  preview();
}

function showGuide() {
  const g = $('guide');
  g.replaceChildren();
  const groups = {'SELECT':'01 · Reading data','WHERE':'02 · Filtering data','JOIN / ON':'03 · Joining tables','DISTINCT':'04 · Extra reading tools','UPDATE / SET':'05 · CRUD theory (read-only case)'};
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
    if (level < 10 && mission?.guide.includes(word)) {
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
  const credited = level === 10 && !verdictAccepted ? 9 : level;
  titles.forEach((title, index) => {
    const li = document.createElement('li');
    setUi(li, (index < credited ? '✓ ' : index === credited ? '→ ' : '') + title);
    li.className = index < credited ? 'done' : index === credited ? 'current' : '';
    $('journal').append(li);
  });
}

function renderMission() {
  stats();
  if (level === 10 && !verdictAccepted) {
    text('missionTag', '07:00 · FINAL REPORT');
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
  if (level === 10) {
    text('missionTag', 'CASE CLOSED · 07:00');
    text('missionTitle', 'Investigation complete');
    text('story', "“The board reviewed your evidence. Adrian Mets used Kevin Kask’s account to conceal an unauthorized payment and attempted to erase the audit. The independent badge and terminal records proved his responsibility; he admitted it during the investigation. HR dismissed him after review. Kevin was cleared, the recovery team restored the system, and you earned a bonus and promotion to senior incident analyst.”");
    text('objective', 'All ten missions completed.');
    text('why', 'You identified the real insider, protected an innocent colleague and connected the evidence without modifying the records.');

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
  stopWorker();
  setBusy(true);

  $('hintBtn').disabled = true;
  $('solutionBtn').disabled = true;
  $('useExample').disabled = true;
  $('reconnectBtn').hidden = false;
  message(msg + ' Your completed missions are preserved. Reconnect to continue.', 'error');
}

function start(draft = '', keepResults = false) {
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
  try { current = new Worker('investigation-v258-study-worker.js'); }
  catch (e) { errorState('SQL engine could not start.'); return; }
  worker = current;

  current.onerror = () => { if (worker === current) errorState('SQL engine could not start.'); };
  current.onmessage = ({ data }) => {
    if (worker !== current) return;
    clearTimeout(timer);

    if (data.type === 'error') {
      if (!mission) { errorState(data.message); return; }
      setBusy(false);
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
      showTables();
      journal(data.journal);
      renderMission();
      if (keepResults && level < 10 && $('results').querySelector('table')) {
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
        ? (data.passed ? 'Change applied to the training database.' : data.changed + ' row changes attempted. The trial was discarded; original evidence preserved.')
        : 'No result set returned.');
      $('results').append(p);
      text('rowCount', data.write ? 'Database change' : 'No rows');
    }

    if (data.passed) {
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
      if (item && level < 10) {
        item.className = 'done';
        setUi(item, '✓ ' + mission.title);
      }
      if (level === 10) { renderMission(); }
    } else {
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
  if (busy || solved || !worker || level === 10) return;
  const query = $('query').value.trim();
  if (!query) {
    message('Type a SQL statement first.', 'error');
    $('query').focus();
    return;
  }
  setBusy(true);
  message('Running SQL against the training database…', 'notice');
  timer = setTimeout(() => errorState('Query exceeded the five-second time limit. No changes were saved.'), 5000);
  try { worker.postMessage({ type: 'run', query }); } catch (e) { errorState('Could not send query.'); }
}

$('runBtn').onclick = run;
$('reconnectBtn').onclick = () => { start($('query').value, true); };
$('nextBtn').onclick = () => { if ($('nextBtn').disabled || busy) return; if (level === 10) openFinalDialog(); else if (solved) start($('query').value, true); };
$('restartBtn').onclick = () => {
  if (confirm(localize('Restart from mission 01? Your progress in this version will be reset.'))) {
    level = 0; verdictAccepted = false;
    $('accusedName').value = ''; $('accusationFeedback').hidden = true;
    save();
    start();
  }
};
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
  if (!mission || solved || busy || level === 10) return;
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
  if (solutionDialog.returnValue === 'yes' && mission === confirmationMission && mission && !solved && !busy && level < 10) {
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

$('themeToggle').onclick = () => { uiTheme = uiTheme === 'dark' ? 'light' : 'dark'; remember('cyberThemeV24', uiTheme); applyTheme(); };
function verifiedName() {
  const audit = tables.audit_events, staff = tables.employees;
  if (!audit || !staff) return null;
  const field = (r,k) => r[audit.columns.indexOf(k)];
  const ids = new Set(audit.values.filter(r => field(r,'incident_id')===12 && field(r,'account_id')===3 && field(r,'verified')===1 && field(r,'action')==='payment_override').map(r => field(r,'actor_id')));
  if (ids.size !== 1) return null;
  const employee = staff.values.find(r => ids.has(r[staff.columns.indexOf('id')]));
  return employee ? String(employee[staff.columns.indexOf('name')]) : null;
}
function normalizeName(name) { return name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase(); }
function openFinalDialog() {
  if (level !== 10 || !verifiedName()) { message('Final report is not ready. Reconnect to load the evidence.', 'error'); return; }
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
  if (level !== 10 || verdictAccepted || !$('accusationDialog').open) return;
  const expected = verifiedName(), entered = normalizeName($('accusedName').value);
  if (!expected) return;
  if (entered !== normalizeName(expected)) {
    text('accusationFeedback', entered ? 'Not quite. Check the verified audit and employee register, then try again.' : 'Enter a first and last name.');
    $('accusationFeedback').hidden = false;
    return;
  }
  verdictAccepted = true; save();
  const last = $('journal').children[9];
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
  const schema = {"columns": {"employees": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "name", "type": "TEXT", "pk": false}, {"name": "department", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}], "logins": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "ip", "type": "TEXT", "pk": false}, {"name": "success", "type": "INTEGER", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}], "access_rights": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "resource", "type": "TEXT", "pk": false}, {"name": "approved", "type": "INTEGER", "pk": false}], "incidents": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "title", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}, {"name": "description", "type": "TEXT", "pk": false}], "audit_events": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "actor_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "account_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "action", "type": "TEXT", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}, {"name": "verified", "type": "INTEGER", "pk": false}, {"name": "severity", "type": "TEXT", "pk": false}], "interviews": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "statement", "type": "TEXT", "pk": false}]}, "links": [{"table": "logins", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "access_rights", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "account_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "actor_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}]};
  const targets = [
  [
    "employees"
  ],
  [
    "incidents"
  ],
  [
    "incidents"
  ],
  [
    "logins"
  ],
  [
    "employees"
  ],
  [
    "employees",
    "logins"
  ],
  [
    "employees",
    "access_rights"
  ],
  [
    "employees",
    "interviews"
  ],
  [
    "audit_events",
    "incidents"
  ],
  [
    "employees",
    "audit_events",
    "incidents"
  ]
];
  const defaults = {employees:[360,24],logins:[18,24],access_rights:[18,345],incidents:[702,24],audit_events:[360,345],interviews:[702,345]};
  const W=960,H=640,CW=240,HEADER=34,RH=27;
  const ns='http://www.w3.org/2000/svg';
  const svg=$('schemaSvg'), viewport=$('schemaViewport');
  const nodeLayer=document.createElementNS(ns,'g'), edgeLayer=document.createElementNS(ns,'g');
  svg.append(edgeLayer,nodeLayer);
  let positions=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,v.slice()]));
  let open=false,zoom=1,drag=null;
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
  const height=n=>HEADER+schema.columns[n].length*RH+8;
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
    positions[name]=[Math.min(W-CW-6,Math.max(6,x)),Math.min(H-height(name)-6,Math.max(6,y))];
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
    columns.forEach((c,i)=>{
      const y=HEADER+i*RH;
      element('line',{x1:1,y1:y,x2:CW-1,y2:y,class:'schema-row-line'},g);
      label(g,11,y+18,c.name,'schema-col-name');
      const type=label(g,185,y+18,c.type,'schema-col-type');type.setAttribute('text-anchor','end');
      const key=label(g,CW-10,y+18,c.pk?'PK':(c.ref||''),'schema-col-key');key.setAttribute('text-anchor','end');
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
    nodes.set(name,{g,flag});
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
  function resize(){
    if(!open)return;
    const fit=Math.min(1,Math.max(.70,(viewport.clientWidth-2)/W));
    const scale=fit*zoom;
    svg.style.width=`${Math.round(W*scale)}px`;svg.style.height=`${Math.round(H*scale)}px`;
    $('schemaZoomValue').textContent=Math.round(zoom*100)+'%';
    $('schemaZoomOut').disabled=zoom<=.75;
    $('schemaZoomIn').disabled=zoom>=2;
  }
  function refresh(){
    const index=solved&&level<10?Math.max(0,level-1):level;
    const active=new Set(level===10?(verdictAccepted?[]:['employees','audit_events','incidents']):targets[index]||[]);
    for(const [name,{g,flag}] of nodes){
      g.classList.toggle('relevant',active.has(name));
      flag.textContent=active.has(name)?localize('Relevant'):'';
      g.setAttribute('aria-label',name+(active.has(name)?' — '+localize('Relevant'):'')+'. '+localize('Use arrow keys to move.'));
    }
    for(const {link,g} of edges)g.classList.toggle('relevant',active.has(link.table)&&active.has(link.target));
    $('schemaGraphMission').textContent=level===10?localize(verdictAccepted?'Case closed':'Final accusation'):localize('Mission')+' '+String(index+1).padStart(2,'0');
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
  $('schemaZoomIn').onclick=()=>{zoom=Math.min(2,zoom+.25);resize();};
  $('schemaZoomOut').onclick=()=>{zoom=Math.max(.75,zoom-.25);resize();};
  $('schemaReset').onclick=()=>{
    positions=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,v.slice()]));zoom=1;draw();resize();viewport.scrollTo(0,0);
  };
  if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(viewport);
  else window.addEventListener('resize',resize);
  draw();refresh();
  return {refresh,setOpen,isOpen:()=>open};
})();

initializeInterface();
start();
