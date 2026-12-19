/* SQL keyword assistance. It never executes a query or supplies mission answers. */
(function () {
  'use strict';
  // Context ranks suggestions, but never hides a matching SQL keyword.
  // This is a learning aid, not a syntax validator. The SQL engine decides validity.
  const keywords = [
    'SELECT','FROM','WHERE','DISTINCT','AND','OR','IN','LIKE','NOT','NOT IN',
    'ORDER BY','ORDER','GROUP BY','GROUP','BY','LIMIT','OFFSET',
    'INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL JOIN','CROSS JOIN','JOIN','INNER','LEFT','RIGHT','FULL','CROSS','ON','AS',
    'COUNT','SUM','AVG','MIN','MAX','TOTAL','ROUND','ABS','LOWER','UPPER','TRIM','LENGTH','SUBSTR','REPLACE','COALESCE',
    'INSERT INTO','INSERT','INTO','VALUES','UPDATE','SET','DELETE FROM','DELETE','RETURNING',
    'ASC','DESC','HAVING','BETWEEN','IS NULL','IS NOT NULL','IS','NULL','EXISTS','CASE','WHEN','THEN','ELSE','END',
    'UNION ALL','UNION','INTERSECT','EXCEPT','ALL','WITH','RECURSIVE','OVER','PARTITION BY',
    'CREATE TABLE','CREATE','TABLE','ALTER TABLE','ALTER','DROP TABLE','DROP','INDEX','VIEW',
    'PRIMARY KEY','FOREIGN KEY','REFERENCES','NOT NULL','UNIQUE','CHECK','DEFAULT',
    'BEGIN','COMMIT','ROLLBACK','PRAGMA','EXPLAIN','CAST','COLLATE','TRUE','FALSE'
  ];
  function suggest(sql, start, end = start) {
    if (start !== end) return null;
    const before = sql.slice(0, start);
    // Tokenize only text before the caret. Quoted values and comments are opaque.
    const lex = /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*(?:'|$)|"(?:""|[^"])*(?:"|$)|`(?:``|[^`])*(?:`|$)|\[[^\]]*(?:\]|$)|[A-Za-z_][A-Za-z_0-9]*|[^\s]/g;
    const tokens = [...before.matchAll(lex)];
    const last = tokens.at(-1);
    if (!last || last.index + last[0].length !== start || !/^[A-Za-z][A-Za-z_0-9]*$/.test(last[0])) return null;
    const prefix = last[0].toUpperCase();
    // Do not complete identifiers after a qualification dot.
    const words = tokens.slice(0, -1).filter(t => !/^--|^\/\*/.test(t[0])).map(t => t[0].toUpperCase());
    const prev = words.at(-1);
    if (prev === '.') return null;
    const has = word => words.includes(word);
    let options = [];
    if (!words.length || prev === '(' && has('IN')) {
      options = ['SELECT'];
    } else if (words[0] === 'SELECT') {
      const after = words.slice(1);
      const clause = after.filter(w => ['FROM','JOIN','WHERE','GROUP','HAVING','ORDER','LIMIT','ON'].includes(w)).at(-1);
      if (!clause) {
        options = ['COUNT','SUM','AVG','MIN','MAX','AS'];
        if (!after.length) options.push('DISTINCT');
        else if (!['SELECT','DISTINCT',',','(','AS'].includes(prev)) options.push('FROM');
      } else if (prev === 'INNER' || prev === 'LEFT' || prev === 'CROSS') options = ['JOIN'];
      else if (prev === 'GROUP' || prev === 'ORDER') options = ['BY'];
      else if (prev === 'FROM' || prev === 'JOIN' || prev === 'AS' || prev === 'BY') options = [];
      else if (clause === 'LIMIT') options = ['OFFSET'];
      else if (clause === 'ORDER') options = ['ASC','DESC','LIMIT'];
      else if (clause === 'GROUP') options = ['HAVING','ORDER BY','LIMIT'];
      else if (clause === 'FROM' || clause === 'JOIN') {
        options = ['AS','INNER JOIN','LEFT JOIN','CROSS JOIN','JOIN','WHERE','GROUP BY','ORDER BY','LIMIT'];
        if (has('JOIN')) options.push('ON');
      } else {
        options = ['AND','OR','LIKE','IN','IS NULL','IS NOT NULL','NOT','GROUP BY','ORDER BY','LIMIT','COUNT','SUM','AVG','MIN','MAX'];
      }
    }
    const items = [...new Set([...options, ...keywords])].filter(w => w.startsWith(prefix) && w !== prefix).slice(0, 7);
    if (!items.length) return null;
    const suffix = sql.slice(start).match(/^[A-Za-z_0-9]*/)[0];
    return {start:last.index,end:start+suffix.length,items};
  }
  function apply(sql, entry, word) {
    const rest = sql.slice(entry.end);
    const space = !rest || /^[A-Za-z_0-9]/.test(rest) ? ' ' : '';
    const value = sql.slice(0, entry.start) + word + space + rest;
    return {value,caret:entry.start+word.length+space.length};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {suggest,apply};
  if (typeof document === 'undefined') return;
  const editor = document.getElementById('query');
  const panel = document.getElementById('sqlSuggestions');
  const choices = document.getElementById('sqlSuggestionChoices');
  const status = document.getElementById('sqlSuggestionStatus');
  if (!editor || !panel || !choices || !status) return;
  let entry = null, active = 0, snapshot = '';
  function hide() {
    entry = null; panel.hidden = true; choices.replaceChildren(); status.textContent = '';
  }
  function mark() {
    [...choices.children].forEach((button,i) => {
      button.classList.toggle('selected', i === active);
      button.setAttribute('aria-pressed',String(i === active));
    });
    status.textContent = entry ? 'SQL suggestion: '+entry.items[active]+'. Arrow keys to select, Enter or Tab to accept, Escape to dismiss.' : '';
  }
  function refresh() {
    if (editor.readOnly || editor.disabled || document.activeElement !== editor) return hide();
    entry = suggest(editor.value,editor.selectionStart,editor.selectionEnd);
    if (!entry) return hide();
    snapshot = editor.value; active = 0; choices.replaceChildren();
    entry.items.forEach((word,i) => {
      const button = document.createElement('button');
      button.type='button'; button.tabIndex=-1; button.textContent=word;
      button.addEventListener('pointerdown',e=>e.preventDefault());
      button.addEventListener('click',()=>choose(i));
      choices.append(button);
    });
    panel.hidden=false; mark();
  }
  function choose(i) {
    if (!entry || editor.readOnly || editor.disabled || editor.value !== snapshot) return hide();
    const current = suggest(editor.value,editor.selectionStart,editor.selectionEnd);
    if (!current || current.start!==entry.start || current.end!==entry.end) return hide();
    const result = apply(editor.value,entry,entry.items[i]);
    if (result.value.length > editor.maxLength && editor.maxLength >= 0) return hide();
    editor.focus();
    editor.value = result.value; editor.setSelectionRange(result.caret,result.caret);
    editor.dispatchEvent(new Event('input',{bubbles:true}));
    hide();
  }
  editor.addEventListener('input',refresh);
  editor.addEventListener('click',refresh);
  editor.addEventListener('blur',hide);
  editor.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !entry) return;
    if (editor.value!==snapshot || editor.readOnly || editor.disabled) return hide();
    if (e.key==='Escape') { e.preventDefault(); hide(); }
    else if (e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault(); active=(active+(e.key==='ArrowDown'?1:-1)+entry.items.length)%entry.items.length; mark();
    } else if ((e.key==='Enter'||e.key==='Tab') && !e.shiftKey) { e.preventDefault(); choose(active); }
    else if (['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key)) hide();
  });
  new MutationObserver(()=>{if(editor.readOnly||editor.disabled) hide();}).observe(editor,{attributes:true,attributeFilter:['readonly','disabled']});
})();
