'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=__dirname;
const init=require(path.join(root,'sql-wasm.js'));
let response;
const ctx=vm.createContext({console,importScripts:()=>{},initSqlJs:()=>init({wasmBinary:fs.readFileSync(path.join(root,'sql-wasm.wasm'))}),postMessage:m=>{response=m;}});
ctx.self=ctx;
vm.runInContext(fs.readFileSync(path.join(root,'investigation-v258-study-worker.js'),'utf8'),ctx);
const tasks=vm.runInContext('tasks',ctx);
const plain=x=>JSON.parse(JSON.stringify(x));
const expected=[{"columns":["id","name","department","status"],"values":[[1,"Martin Tamm","IT","active"],[2,"Laura Saar","Finance","active"],[3,"Kevin Kask","Support","active"],[4,"Anna Paju","HR","active"],[5,"Sofia Reed","Security","active"],[6,"Daniel Park","Operations","active"],[7,"Marta Ruut","IT","active"],[8,"Oliver Sepp","Finance","active"],[9,"Nora Laan","Support","active"],[10,"Markus Kivi","HR","active"],[11,"Eliise Pärn","Security","active"],[12,"Rasmus Lepp","Operations","active"],[13,"Hanna Vool","IT","active"],[14,"Robin Aas","Finance","active"],[15,"Mia Hunt","Support","active"],[16,"Erik Kallas","HR","active"],[17,"Kaisa Mänd","Security","active"],[18,"Andres Vaher","Operations","active"],[19,"Liisa Oja","IT","active"],[20,"Samuel Berg","Finance","active"],[21,"Grete Kuusk","Support","active"],[22,"Tobias Hall","HR","active"],[23,"Adrian Mets","Security","active"],[24,"Elina Raud","Operations","active"],[25,"Kristjan Kukk","IT","active"],[26,"Riin Ots","Finance","active"],[27,"Viktor Rand","Support","active"],[28,"Emma Vesk","HR","active"],[29,"Oskar Põld","Security","active"],[30,"Helena Sild","Operations","active"]]},{"columns":["id","title","status","description"],"values":[[12,"Morning payment outage","open","backup disabled; external session 203.0.113.77 at 05:52"]]},{"columns":["id","title","status","description"],"values":[[3,"Backup maintenance","resolved","Planned backup test"],[10,"Storage warning","resolved","backup disk capacity"],[12,"Morning payment outage","open","backup disabled; external session 203.0.113.77 at 05:52"]]},{"columns":["id","employee_id","ip","success","event_time"],"values":[[76,11,"203.0.113.77",1,"05:44"],[77,19,"203.0.113.77",1,"05:47"],[78,26,"203.0.113.77",1,"05:49"],[79,3,"203.0.113.77",1,"05:52"]]},{"columns":["id","name","department","status"],"values":[[3,"Kevin Kask","Support","active"],[11,"Eliise Pärn","Security","active"],[19,"Liisa Oja","IT","active"],[26,"Riin Ots","Finance","active"]]},{"columns":["name","ip","event_time"],"values":[["Oliver Sepp","192.0.2.13","05:07"],["Mia Hunt","192.0.2.16","05:14"],["Tobias Hall","192.0.2.19","05:21"],["Oskar Põld","192.0.2.22","05:28"],["Daniel Park","192.0.2.25","05:35"],["Hanna Vool","192.0.2.28","05:42"],["Samuel Berg","192.0.2.31","05:49"],["Viktor Rand","192.0.2.34","05:56"],["Anna Paju","192.0.2.37","05:03"],["Eliise Pärn","192.0.2.40","05:10"],["Andres Vaher","192.0.2.43","05:17"],["Kristjan Kukk","192.0.2.46","05:24"],["Laura Saar","192.0.2.49","05:31"],["Nora Laan","192.0.2.52","05:38"],["Erik Kallas","192.0.2.55","05:45"],["Adrian Mets","192.0.2.58","05:52"],["Helena Sild","192.0.2.61","05:59"],["Marta Ruut","192.0.2.64","05:06"],["Robin Aas","192.0.2.67","05:13"],["Grete Kuusk","192.0.2.70","05:20"],["Emma Vesk","192.0.2.73","05:27"],["Sofia Reed","192.0.2.76","05:34"],["Rasmus Lepp","192.0.2.79","05:41"],["Liisa Oja","192.0.2.82","05:48"],["Riin Ots","192.0.2.85","05:55"],["Kevin Kask","192.0.2.88","05:02"],["Markus Kivi","192.0.2.91","05:09"],["Kaisa Mänd","192.0.2.94","05:16"],["Elina Raud","192.0.2.97","05:23"],["Martin Tamm","192.0.2.10","05:30"],["Oliver Sepp","192.0.2.13","05:37"],["Mia Hunt","192.0.2.16","05:44"],["Tobias Hall","192.0.2.19","05:51"],["Oskar Põld","192.0.2.22","05:58"],["Daniel Park","192.0.2.25","05:05"],["Hanna Vool","192.0.2.28","05:12"],["Samuel Berg","192.0.2.31","05:19"],["Viktor Rand","192.0.2.34","05:26"],["Anna Paju","192.0.2.37","05:33"],["Eliise Pärn","192.0.2.40","05:40"],["Andres Vaher","192.0.2.43","05:47"],["Kristjan Kukk","192.0.2.46","05:54"],["Laura Saar","192.0.2.49","05:01"],["Nora Laan","192.0.2.52","05:08"],["Erik Kallas","192.0.2.55","05:15"],["Adrian Mets","192.0.2.58","05:22"],["Helena Sild","192.0.2.61","05:29"],["Marta Ruut","192.0.2.64","05:36"],["Robin Aas","192.0.2.67","05:43"],["Grete Kuusk","192.0.2.70","05:50"],["Emma Vesk","192.0.2.73","05:57"],["Sofia Reed","192.0.2.76","05:04"],["Rasmus Lepp","192.0.2.79","05:11"],["Liisa Oja","192.0.2.82","05:18"],["Riin Ots","192.0.2.85","05:25"],["Kevin Kask","192.0.2.88","05:32"],["Markus Kivi","192.0.2.91","05:39"],["Kaisa Mänd","192.0.2.94","05:46"],["Elina Raud","192.0.2.97","05:53"],["Martin Tamm","192.0.2.10","05:00"],["Oliver Sepp","192.0.2.13","05:07"],["Mia Hunt","192.0.2.16","05:14"],["Tobias Hall","192.0.2.19","05:21"],["Oskar Põld","192.0.2.22","05:28"],["Daniel Park","192.0.2.25","05:35"],["Hanna Vool","192.0.2.28","05:42"],["Samuel Berg","192.0.2.31","05:49"],["Viktor Rand","192.0.2.34","05:56"],["Anna Paju","192.0.2.37","05:03"],["Eliise Pärn","192.0.2.40","05:10"],["Andres Vaher","192.0.2.43","05:17"],["Kristjan Kukk","192.0.2.46","05:24"],["Laura Saar","192.0.2.49","05:31"],["Nora Laan","192.0.2.52","05:38"],["Kevin Kask","203.0.113.77","05:41"],["Eliise Pärn","203.0.113.77","05:44"],["Liisa Oja","203.0.113.77","05:47"],["Riin Ots","203.0.113.77","05:49"],["Kevin Kask","203.0.113.77","05:52"],["Kaisa Mänd","203.0.113.77","05:55"]]},{"columns":["name","resource","approved"],"values":[["Kevin Kask","finance_admin",0],["Eliise Pärn","finance_admin",0],["Liisa Oja","finance_admin",0],["Riin Ots","finance_admin",1],["Adrian Mets","finance_admin",1],["Marta Ruut","finance_admin",1],["Oliver Sepp","finance_admin",0],["Rasmus Lepp","finance_admin",1]]},{"columns":["name","statement"],"values":[["Kevin Kask","My account was used, but I was away from the terminal. Account ID 3."],["Sofia Reed","The terminal audit checks badges independently: verified = 1 confirms the operator; actor_id is not account_id."],["Robin Aas","The terminal showed a payment_override action during incident 12."]]},{"columns":["id","account_id","actor_id","action","event_time","title"],"values":[[47,3,23,"disable_backup","05:54","Morning payment outage"],[48,3,23,"payment_override","05:55","Morning payment outage"],[49,3,5,"inspect_alert","05:58","Morning payment outage"],[50,3,23,"erase_audit","05:57","Morning payment outage"]]},{"columns":["name","department","action","title"],"values":[["Adrian Mets","Security","payment_override","Morning payment outage"]]}];
const counts={"employees": 30, "logins": 80, "access_rights": 45, "incidents": 15, "audit_events": 50, "interviews": 12};
const graph={"columns": {"employees": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "name", "type": "TEXT", "pk": false}, {"name": "department", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}], "logins": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "ip", "type": "TEXT", "pk": false}, {"name": "success", "type": "INTEGER", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}], "access_rights": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "resource", "type": "TEXT", "pk": false}, {"name": "approved", "type": "INTEGER", "pk": false}], "incidents": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "title", "type": "TEXT", "pk": false}, {"name": "status", "type": "TEXT", "pk": false}, {"name": "description", "type": "TEXT", "pk": false}], "audit_events": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "actor_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "account_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "action", "type": "TEXT", "pk": false}, {"name": "event_time", "type": "TEXT", "pk": false}, {"name": "verified", "type": "INTEGER", "pk": false}, {"name": "severity", "type": "TEXT", "pk": false}], "interviews": [{"name": "id", "type": "INTEGER", "pk": true}, {"name": "incident_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "employee_id", "type": "INTEGER", "pk": false, "ref": "FK"}, {"name": "statement", "type": "TEXT", "pk": false}]}, "links": [{"table": "logins", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "access_rights", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "account_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "actor_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "audit_events", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "employee_id", "target": "employees", "targetColumn": "id", "declared": true}, {"table": "interviews", "column": "incident_id", "target": "incidents", "targetColumn": "id", "declared": true}]};
function rowSignature(result){return JSON.stringify([result.columns.length,result.values.map(r=>JSON.stringify(r)).sort()]);}
async function send(data){response=null;await ctx.onmessage({data});assert(response,'Missing worker response');return plain(response);}
async function initLevel(level){const r=await send({type:'init',level});assert.equal(r.type,'ready',JSON.stringify(r));return r;}
async function run(query){return send({type:'run',query});}
(async()=>{
assert.equal(tasks.length,10);
assert(tasks.every(t=>!t.write));
const full=await initLevel(10);
const initial=await initLevel(0);
assert.deepEqual(Object.keys(initial.tables),["employees"]);
assert.deepEqual(Object.keys(full.tables),Object.keys(counts));
for(const [n,c] of Object.entries(counts))assert.equal(full.tables[n].values.length,c,n);
assert.deepEqual(full.tables.interviews.values.map(r=>r[3]),["Routine backup test", "Network inspection", "Disk warning", "My account was used, but I was away from the terminal. Account ID 3.", "The terminal audit checks badges independently: verified = 1 confirms the operator; actor_id is not account_id.", "The terminal showed a payment_override action during incident 12.", "I opened an ordinary report.", "I reviewed an invoice.", "I checked a scheduled job.", "Access review finished", "Invoice corrected", "Old login lock"]);
assert.deepEqual(full.tables.incidents.values.map(r=>r[3]),["Printer queue stuck", "Expired token", "Planned backup test", "Mail delivery delayed", "Scheduled sync", "Approved reset", "Switch diagnostics", "Lost badge replaced", "Slow report", "backup disk capacity", "Practice alert", "backup disabled; external session 203.0.113.77 at 05:52", "Routine permission review", "Earlier corrected invoice", "Old login failure"]);
// Check the actual SQLite schema using the exact same SQL.js/WASM files as the website.
const SQL=await init({wasmBinary:fs.readFileSync(path.join(root,'sql-wasm.wasm'))});
const d=new SQL.Database(); d.run(vm.runInContext('seed',ctx));
assert.equal(d.exec('PRAGMA foreign_key_check').length,0);
for(const [name,columns] of Object.entries(graph.columns)){
 const raw=d.exec('PRAGMA table_info('+name+')')[0].values;
 assert.deepEqual(raw.map(x=>[x[1],x[2],Boolean(x[5])]),columns.map(x=>[x.name,x.type,x.pk]));
 const links=d.exec('PRAGMA foreign_key_list('+name+')')[0]?.values||[];
 assert.deepEqual(links.map(x=>`${x[3]}:${x[2]}.${x[4]}`).sort(),graph.links.filter(x=>x.table===name).map(x=>`${x.column}:${x.target}.${x.targetColumn}`).sort());
}
d.close();
const unlockMission={employees:1,incidents:2,logins:4,access_rights:7,interviews:8,audit_events:9};
for(let i=0;i<tasks.length;i++){
 const ready=await initLevel(i); assert.equal(ready.mission.title,tasks[i].title);
 const allowed=Object.keys(counts).filter(n=>unlockMission[n]<=i+1);
 const locked=Object.keys(counts).filter(n=>!allowed.includes(n));
 assert.deepEqual(Object.keys(ready.tables),allowed);
 assert.deepEqual(ready.tables,Object.fromEntries(allowed.map(n=>[n,full.tables[n]])));
 assert.deepEqual(ready.newlyUnlocked,Object.keys(counts).filter(n=>unlockMission[n]===i+1));
 const catalog=await run("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
 assert.equal(catalog.type,'result');
 assert.deepEqual(catalog.result.values.map(r=>r[0]),allowed.slice().sort());
 for(const n of locked){
  for(const sql of ['SELECT * FROM '+n+';', 'SELECT * FROM main."'+n+'";','WITH clue AS (SELECT * FROM '+n+') SELECT * FROM clue;', 'SELECT * FROM employees JOIN '+n+' ON 1=1;']){
   const blocked=await run(sql); assert.equal(blocked.type,'error',sql); assert.match(blocked.message,/locked/i);
  }
  const metadata=await run("SELECT name FROM pragma_table_info('"+n+"');");
  assert.equal(metadata.type,'result');assert.deepEqual(metadata.result.values,[]);
 }
 for(const n of allowed){
  const read=await run('SELECT * FROM '+n+';');
  assert.equal(read.type,'result');assert.equal(read.result.values.length,counts[n]);
 }

 let r=await run('SELECT 0;'); assert.equal(r.type,'result',JSON.stringify(r)); assert.equal(r.passed,false); assert.deepEqual(r.tables,ready.tables);
 r=await run(tasks[i].sql);assert.equal(r.type,'result',JSON.stringify(r));assert.equal(r.passed,true,JSON.stringify(r));
 assert.equal(rowSignature(r.result),rowSignature(expected[i]),'Unexpected mission result '+(i+1));assert.deepEqual(r.tables,ready.tables);
 console.log('PASS mission '+(i+1)+': exact expected rows, wrong result rejected, evidence unchanged');
}
for(const [i,q] of Object.entries({"5": "SELECT e.name,l.ip,l.event_time FROM logins l JOIN employees e ON l.employee_id=e.id;", "6": "SELECT e.name,a.resource,a.approved FROM access_rights a JOIN employees e ON a.employee_id=e.id WHERE a.resource='finance_admin';", "7": "SELECT employees.name,interviews.statement FROM interviews JOIN employees ON interviews.employee_id=employees.id WHERE interviews.incident_id=12 AND interviews.statement LIKE '%terminal%';", "8": "SELECT audit_events.id,audit_events.account_id,audit_events.actor_id,audit_events.action,audit_events.event_time,incidents.title FROM audit_events JOIN incidents ON audit_events.incident_id=incidents.id WHERE audit_events.incident_id=12 AND audit_events.account_id=3 AND audit_events.verified=1;", "9": "SELECT e.name, e.department, a.action, i.title FROM employees AS e JOIN audit_events AS a ON e.id = a.actor_id JOIN incidents AS i ON a.incident_id = i.id WHERE a.incident_id = 12 AND a.account_id = 3 AND a.verified = 1 AND a.action = 'payment_override';"})){ await initLevel(Number(i)); const alt=await run(q); assert.equal(alt.passed,true,JSON.stringify(alt)); assert.equal(rowSignature(alt.result),rowSignature(expected[i])); console.log("PASS equivalent query mission "+(Number(i)+1)); }
await initLevel(0);
let r=await run('SELECT * FROM employees; SELECT * FROM employees;');assert.equal(r.type,'error');
r=await run('DELETE FROM employees;');assert.equal(r.type,'error');
r=await run('UPDATE employees SET status=\'blocked\';');assert.equal(r.type,'error');
r=await run('INSERT INTO employees VALUES (99,\'Example\',\'IT\',\'active\');');assert.equal(r.type,'error');
r=await run('SELECT * FROM employees ORDER BY name DESC;');assert.equal(r.passed,true);assert.deepEqual(r.tables,initial.tables);
await initLevel(9);r=await run(tasks[9].sql);assert.equal(r.result.values.length,1);
assert.deepEqual(r.result.values,expected[9].values);
r=await initLevel(10);assert.equal(r.mission,null);assert.deepEqual(r.tables,full.tables);
r=await initLevel(0);assert.deepEqual(r.tables,initial.tables);
console.log('PASS: progressive SQLite schema, locked SQL queries, cumulative unlocks, 232 total records, exact final evidence and restart relocks');
})().catch(e=>{console.error(e);process.exitCode=1;});


const uiSource=fs.readFileSync(path.join(root,'investigation-v258-study.js'),'utf8');
const helper=uiSource.slice(uiSource.indexOf('function evidenceCellText('),uiSource.indexOf('function table(target, data)'));
const uiCtx=vm.createContext({});
vm.runInContext(helper,uiCtx);
for(const v of ['backup disabled','ordinary / value',1,null]){
  uiCtx.cell={};uiCtx.value=v;vm.runInContext('evidenceCellText(cell,value)',uiCtx);
  assert.equal(uiCtx.cell.textContent,v===null?'NULL':String(v));
}
console.log('PASS: displayed cells preserve raw SQL values');
