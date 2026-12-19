'use strict';
// Regression checks for the real UI handlers in a deterministic DOM model.
// Actual browser modal focus, layout and colours still require manual QA.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, 'investigation.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
assert.match(html, /Operation: Blackout Protocol/);
assert.doesNotMatch(html, /INCIDENT RESPONSE UNIT · FIELD TERMINAL|<span>SQLite<\/span>/);
assert.match(html, /id="tableUnlockCount"/);
assert.match(html, /<strong>Evidence database:<\/strong>/);
assert.match(html, /<strong>FK:<\/strong>/);
assert.match(html, /<strong>REF:<\/strong>/);
assert.match(html, /<strong>PK:<\/strong>/);
assert.doesNotMatch(html, /local training database|One SQL statement at a time|Fictional training data\./);
assert.ok(html.indexOf('MAYA CHEN') < html.indexOf('id="missionTitle"'));
assert.doesNotMatch(html, /Incident commander/);
assert.match(html, /<strong>MAYA CHEN:<\/strong> <span class="speaker-name">COMPANY OWNER<\/span>/);
for (const [id, expanded] of Object.entries({missionStoryCard:true,missionAssignmentCard:true,missionWhyCard:false})) {
  const button = html.match(new RegExp('<button[^>]*data-panel="'+id+'"[^>]*>'))[0];
  assert.ok(button.includes('aria-expanded="'+expanded+'"'));
  const body = html.match(new RegExp('<div id="'+id+'Body"[^>]*>'))[0];
  assert.equal(body.includes(' hidden'),!expanded);
}
const card = html.match(/<section[^>]*id="journalCard"[^>]*>[\s\S]*?<\/section>/)[0];
assert.match(card, /<\/details>\s*<div class="journal-actions">[\s\S]*?id="restartBtn"/);
assert.equal((html.match(/id="restartBtn"/g) || []).length, 1);
const modal = html.match(/<dialog id="restartConfirm"[\s\S]*?<\/dialog>/)[0];
assert.match(modal, /<form method="dialog">/);
assert.match(modal, /class="confirm-yes" value="yes"/);
assert.match(modal, /class="confirm-no" value="cancel" autofocus/);
assert.match(modal, /All mission progress and investigator notes will be deleted/);
assert.ok(html.indexOf('id="tableDescription"') < html.indexOf('id="schema"'));
class Element {
  constructor(id = '') { this.id = id; this.dataset = {}; this.children = []; this.events = {}; this.value = ''; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  set textContent(value) { this.children = [String(value)]; }
  get textContent() { return this.children.map(node => typeof node === 'string' ? node : node.textContent).join(''); }
  addEventListener(name, fn) { this.events[name] = fn; }
  showModal() { this.open = true; }
  close(value) { if (value !== undefined) this.returnValue = value; this.open = false; this.events.close(); }
}
const elements = new Map();
const $ = id => { if (!elements.has(id)) elements.set(id, new Element(id)); return elements.get(id); };
const storage = new Map([['notes', 'Keep this clue']]);
const ctx = vm.createContext({ $, localStorage:{setItem:(k,v)=>storage.set(k,String(v)),getItem:k=>storage.get(k)??null}, document: {
  createElement: tag => new Element(tag), createTextNode: s => s
}});
const helpers = src.slice(src.indexOf('function localize('), src.indexOf('// Independent disclosures.'));
const restart = src.slice(src.indexOf("const restartDialog = $('restartConfirm');"), src.indexOf("$('hintBtn').onclick ="));
vm.runInContext(helpers + '\n' + `
let level=8, verdictAccepted=true, starts=0, graphResets=0, graphOpen=true;
const storageKey='progress', verdictKey='verdict', notesKey='notes';
const notes=$('notebookText'); notes.value=localStorage.getItem(notesKey);
function text(id,v){setUi($(id),v);}
function start(){starts++;}
$('schemaReset').onclick=()=>graphResets++;
const schemaGraph={setOpen:v=>{graphOpen=v;}};
this.state=()=>({level,verdictAccepted,starts,notes:notes.value,graphResets,graphOpen});
this.setUi=setUi;
` + '\n' + src.slice(src.indexOf('function save()'),src.indexOf('function renderProgress()')) + '\n' + src.slice(src.indexOf('function updateNotesCount()'),src.indexOf("notes.addEventListener('input',saveNotes);")) + '\n' + restart, ctx);
for (const id of ['story', 'objective', 'why']) {
  const el = $(id);
  const original = 'Use the register (employees) and the history (logins).';
  ctx.setUi(el, original);
  assert.equal(el.textContent, original);
  assert.deepEqual(el.children.filter(e => e.id === 'strong').map(e => e.textContent), ['employees', 'logins']);
  ctx.setUi(el, 'No brackets');
  assert.equal(el.textContent, 'No brackets');
  assert.equal(el.children.filter(e => e.id === 'strong').length, 0);
  ctx.setUi(el, '(<img src=x>)');
  assert.equal(el.textContent, '(<img src=x>)');
}
ctx.setUi($('schema'), 'employees (id, name)');
assert.equal($('schema').textContent, 'employees (id, name)');
assert.deepEqual($('schema').children.filter(e => e.id === 'strong').map(e => e.textContent), ['id, name']);
// Every current table description keeps exactly its original punctuation and text.
const descriptionsCode = src.slice(src.indexOf('const descriptions = {'), src.indexOf('const columnGuide ='));
const descriptions = vm.runInNewContext(descriptionsCode + '\n descriptions;');
const meanings = {
  employees: ['Employee register:'], logins: ['Login history:', 'success:', 'successful', 'failed'],
  access_rights: ['Access permissions:', 'approved:', 'approved', 'unapproved'],
  incidents: ['Incident register:'], audit_events: ['Independent audit:', 'actual operator', 'account used', 'verified:', 'confirmed', 'unconfirmed'],
  interviews: ['Witness statements:'], case_evidence: ['Working evidence register:','status:','unverified lead','registered','accepted']
};
for (const [table, description] of Object.entries(descriptions)) {
  const el = $('tableDescription');
  ctx.setUi(el, description);
  assert.equal(el.textContent, description);
  assert.deepEqual(el.children.filter(e => e.id === 'strong').map(e => e.textContent), meanings[table]);
}
ctx.setUi($('results'), 'value (unmodified)');
assert.deepEqual($('results').children, ['value (unmodified)']);
const dialog = $('restartConfirm');
$('accusedName').value = 'Example'; $('accusationFeedback').hidden = false;
$('restartBtn').onclick();
assert.equal(dialog.open, true);
assert.equal(ctx.state().level, 8);
dialog.close('cancel');
assert.equal(ctx.state().starts, 0);
$('restartBtn').onclick();
dialog.events.cancel();
dialog.close();
assert.equal(ctx.state().level, 8);
assert.equal(storage.has('progress'), false);
assert.equal(storage.get('notes'), 'Keep this clue');
assert.equal(ctx.state().notes, 'Keep this clue');
$('restartBtn').onclick();
dialog.close('yes');
assert.equal(ctx.state().level, 0);
assert.equal(ctx.state().verdictAccepted, false);
assert.equal(ctx.state().notes, '');
assert.equal(storage.get('notes'), '');
assert.equal(storage.get('progress'), '0');
assert.equal(storage.get('verdict'), 'no');
assert.equal($('notesCount').textContent, '0 / 20000');
assert.equal(ctx.state().graphResets, 1);
assert.equal(ctx.state().graphOpen, false);
assert.equal(ctx.state().starts, 1);
assert.equal($('accusedName').value, '');
assert.equal($('accusationFeedback').hidden, true);
$('restartBtn').onclick();
assert.equal(dialog.returnValue, 'cancel');
dialog.close();
assert.equal(ctx.state().starts, 1);
console.log('PASS: attached restart action, confirm/cancel/Escape, full reset and persisted empty notes, graph reset, safe brief, schema and definition emphasis');

const cards = ['missionStoryCard','missionAssignmentCard','missionWhyCard'];
const controls = new Map(), panels = new Map(), bodies = new Map();
for (const id of cards) {
  const body = {hidden:id==='missionWhyCard',contains:()=>false};
  const attrs = {'aria-expanded':String(!body.hidden)};
  const button = {dataset:{panel:id,panelLabel:id},getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,
    addEventListener:(name,fn)=>button[name]=fn,focus(){}};
  const panel = {querySelector:()=>button,classList:{toggle:(k,v)=>panel.collapsed=v}};
  controls.set(id,button);panels.set(id,panel);bodies.set(id+'Body',body);
}
const disclosureContext = vm.createContext({$:id=>panels.get(id)||bodies.get(id),localize:s=>s,
  document:{querySelectorAll:()=>[...controls.values()],activeElement:null}});
vm.runInContext(src.slice(src.indexOf('function updatePanelDisclosure('),src.indexOf('function initializeInterface()'))+
  '\n'+src.slice(src.indexOf('function resetBriefCards()'),src.indexOf('function renderMission()'))+
  '\nthis.reset=resetBriefCards;',disclosureContext);
for (const [id, button] of controls) {
  const body=bodies.get(id+'Body'),old=body.hidden;
  button.click();assert.equal(body.hidden,!old);
  assert.equal(button.getAttribute('aria-expanded'),String(old));
  for (const other of cards.filter(x=>x!==id)) {
    assert.equal(bodies.get(other+'Body').hidden,other==='missionWhyCard');
  }
  button.click();assert.equal(body.hidden,old);
}
for (const button of controls.values()) button.click();
disclosureContext.reset();
for(const id of cards) {
  assert.equal(bodies.get(id+'Body').hidden,id==='missionWhyCard');
  assert.equal(controls.get(id).getAttribute('aria-expanded'),String(id!=='missionWhyCard'));
}
console.log('PASS: Maya Chen placement, three independent mission disclosures and new-mission defaults');

// Exercise the actual table-tab rendering with the worker's partial table map.
const tabHost=new Element('tables');
const tabCtx=vm.createContext({
  $:id=>{assert.equal(id,'tables');return tabHost;},
  document:{createElement:()=>({setAttribute(k,v){this[k]=v;}})},
  descriptions:Object.fromEntries(['employees','logins','access_rights','incidents','audit_events','interviews','case_evidence'].map(n=>[n,'description'])),
  tables:{employees:{}},
  selected:'employees',
  schemaGraph:{setOpen(){},isOpen:()=>false},
  preview(){},
  text:(id,value)=>{tabCtx[id]=value;}
});
vm.runInContext(src.slice(src.indexOf('function showTables()'),src.indexOf('function showGuide()'))+'\nthis.show=showTables;',tabCtx);
tabCtx.show();
assert.equal(tabHost.children.length,7);
assert.equal(tabHost.children.filter(b=>b.disabled).length,6);
assert.equal(tabCtx.tableUnlockCount,'1 / 7 unlocked');
const lockedTab=tabHost.children.find(b=>b.textContent==='audit_events');
assert.equal(lockedTab.disabled,true);
assert.equal(lockedTab.onclick,undefined);
tabCtx.tables={employees:{},incidents:{}};
tabCtx.show();
const unlockedTab=tabHost.children.find(b=>b.textContent==='incidents');
assert.equal(unlockedTab.disabled,false);
unlockedTab.onclick();
assert.equal(tabCtx.selected,'incidents');
assert.equal(tabCtx.tableUnlockCount,'2 / 7 unlocked');
tabCtx.tables={employees:{}};
tabCtx.show();
assert.equal(tabCtx.selected,'employees');
console.log('PASS: locked table buttons, unlocked count, selection and relocking');
