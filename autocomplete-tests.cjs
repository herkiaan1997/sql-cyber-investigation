'use strict';
const assert=require('node:assert/strict');
const {suggest,apply}=require('./sql-autocomplete.js');
function check(s,word){const r=suggest(s,s.length);assert.ok(r?.items.includes(word),s+' -> '+word);return r;}
function none(s){assert.equal(suggest(s,s.length),null,s);}
check('SE','SELECT');check('se','SELECT');check('FR','FROM');check('fr','FROM');check('SELECT * FR','FROM');
check('WH','WHERE');check('CO','COUNT');check('DI','DISTINCT');
check('SU','SUM');check('GRO','GROUP BY');check('ORD','ORDER BY');check('LI','LIMIT');
check('IN','INSERT INTO');check('UP','UPDATE');check('DEL','DELETE FROM');
check('unrelated FR','FROM');check('x WH','WHERE');check('UPDATE recovery_tasks SE','SET');
check('INSERT IN','INTO');check('DELETE FR','FROM');none('not_a_sql_word');none('FRUIT');
assert.equal(check('SE','SELECT').items[0],'SELECT');
assert.equal(check('SELECT * FR','FROM').items[0],'FROM');
check('SELECT DI','DISTINCT');check('SELECT CO','COUNT');check('SELECT SU','SUM');
check('SELECT * FROM employees WH','WHERE');check('SELECT * FROM employees IN','INNER JOIN');
check('SELECT * FROM employees WHERE id=1 AN','AND');
check('SELECT * FROM employees WHERE id=1 O','OR');
check('SELECT * FROM employees GRO','GROUP BY');check('SELECT * FROM employees ORD','ORDER BY');
check('SELECT * FROM employees ORDER B','BY');check('SELECT * FROM employees LIM','LIMIT');
none("SELECT * FROM employees WHERE name='SE");none('-- SE');none('/* SE');none('SELECT * FROM e.FR');
check('SELECT * FROM FR','FROM');assert.equal(suggest('SELECT',0,2),null);
const r=suggest('SELECT * FROm employees',10);assert.ok(r.items.includes('FROM'));
assert.equal(apply('SELECT * FROm employees',r,'FROM').value,'SELECT * FROM employees');
assert.deepEqual(apply('SE',check('SE','SELECT'),'SELECT'),{value:'SELECT ',caret:7});
console.log('PASS: SQL contexts, prefixes, protected text, token replacement and manual editing');
