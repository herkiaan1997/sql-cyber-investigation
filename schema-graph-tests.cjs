'use strict';
// Exercise the original graph closure with a small deterministic DOM/viewport
// model. Browser rendering and real pointer hardware still need manual QA.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Element {
  constructor(tag='div'){
    this.tag=tag;this.children=[];this.attrs={};this.style={};this.handlers={};
    const set=new Set();
    this.classList={add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle:(k,on)=>on?set.add(k):set.delete(k)};
  }
  append(...els){this.children.push(...els);}
  insertBefore(el,ref){this.children.splice(this.children.indexOf(ref),0,el);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  addEventListener(name,fn){(this.handlers[name]??=[]).push(fn);}
  setPointerCapture(){}
  focus(){}
  emit(name,data={}){const e={button:0,pointerId:1,pointerType:'mouse',clientX:0,clientY:0,deltaMode:0,defaultPrevented:false,...data,preventDefault(){this.defaultPrevented=true;}};for(const fn of this.handlers[name]??[])fn(e);return e;}
}
const items=new Map();
const $=id=>{if(!items.has(id))items.set(id,new Element());return items.get(id);};
const svg=$('schemaSvg'),view=$('schemaViewport');
Object.assign(view,{clientWidth:960,clientHeight:620,clientLeft:1,clientTop:1});
const camera=()=>svg.attrs.viewBox.split(' ').map(Number);
svg.getBoundingClientRect=()=>({left:1,top:1,width:parseFloat(svg.style.width)||0,height:parseFloat(svg.style.height)||0,right:1+(parseFloat(svg.style.width)||0),bottom:1+(parseFloat(svg.style.height)||0)});
svg.getScreenCTM=()=>({inverse:()=>({})});
svg.createSVGPoint=()=>({x:0,y:0,matrixTransform(){const r=svg.getBoundingClientRect(),[x,y,w,h]=camera();return {x:x+(this.x-r.left)*w/r.width,y:y+(this.y-r.top)*h/r.height};}});
const source=fs.readFileSync(require('node:path').join(__dirname,'investigation.js'),'utf8');
const graph=source.slice(source.indexOf('const schemaGraph = (() => {'),source.indexOf('\ninitializeInterface();'));
const ctx=vm.createContext({$,document:{createElementNS:(_,tag)=>new Element(tag)},window:{addEventListener(){}},localize:s=>s,text:(id,s)=>{$(id).textContent=s;},solved:false,level:2,verdictAccepted:false,selected:'employees',tables:Object.fromEntries(['employees','logins','access_rights','incidents','audit_events','interviews'].map(n=>[n,{}]))});
vm.runInContext(graph+'\nthis.graph=schemaGraph;',ctx);
ctx.graph.setOpen(true);
assert.equal(svg.children[0].tag,'defs');
assert.equal(svg.children[0].children[0].attrs.patternUnits,'userSpaceOnUse');
assert.equal(svg.children[1].attrs.fill,'url(#schemaDotPattern)');
assert.equal($('schemaZoomValue').textContent,'100%');
const wheel=(dy,x=450,y=300,more={})=>view.emit('wheel',{deltaY:dy,clientX:x,clientY:y,...more});
const grid=svg.children[1];
function checkFull(){
  const [x,y,w,h]=camera();
  assert.equal(parseFloat(svg.style.width),view.clientWidth);
  assert.deepEqual(['x','y','width','height'].map(k=>Number(grid.attrs[k])),[x,y,w,h]);
}
function dragCanvas(){
  const before=camera();
  const r=svg.getBoundingClientRect();
  view.emit('pointerdown',{clientX:400,clientY:300});
  assert.equal(view.classList.contains('is-panning'),true);
  view.emit('pointermove',{clientX:360,clientY:270});
  const after=camera();
  assert.ok(Math.abs(after[0]-before[0]-40*before[2]/r.width)<.001);
  assert.ok(Math.abs(after[1]-before[1]-30*before[3]/r.height)<.001);
  view.emit('pointerup');assert.equal(view.classList.contains('is-panning'),false);
  checkFull();
}
checkFull();dragCanvas();$('schemaReset').onclick();
wheel(100);assert.equal($('schemaZoomValue').textContent,'75%');checkFull();dragCanvas();
$('schemaReset').onclick();
assert.equal(wheel(-100).defaultPrevented,true);
assert.equal($('schemaZoomValue').textContent,'125%');
const before=camera(),r=svg.getBoundingClientRect(),u=(450-r.left)/r.width,v=(300-r.top)/r.height;
wheel(-100);
const after=camera();
assert.equal($('schemaZoomValue').textContent,'150%');
assert.ok(Math.abs(after[0]+u*after[2]-before[0]-u*before[2])<.001);
assert.ok(Math.abs(after[1]+v*after[3]-before[1]-v*before[3])<.001);
assert.equal(wheel(-100,450,300,{ctrlKey:true}).defaultPrevented,false);
dragCanvas();
const node=svg.children[3].children[0];const [x,y,w,h]=camera();
const gx=r.left+(380-x)*r.width/w,gy=r.top+(35-y)*r.height/h;
const e=node.emit('pointerdown',{clientX:gx,clientY:gy});
assert.equal(e.defaultPrevented,true);
view.emit('pointerdown',{clientX:gx,clientY:gy,defaultPrevented:true});
assert.equal(view.classList.contains('is-panning'),false);
const original=node.attrs.transform;node.emit('pointermove',{clientX:gx+30,clientY:gy+20});
assert.notEqual(node.attrs.transform,original);
node.emit('pointerup');
for(let i=0;i<8;i++)wheel(-100);
assert.equal($('schemaZoomValue').textContent,'200%');checkFull();
for(let i=0;i<8;i++)wheel(100);
assert.equal($('schemaZoomValue').textContent,'75%');checkFull();
$('schemaReset').onclick();assert.equal($('schemaZoomValue').textContent,'100%');
const reset=camera();
assert.ok(Math.abs(reset[0]+reset[2]/2-480)<.001);
assert.ok(Math.abs(reset[1]+reset[3]/2-339)<.001);
view.emit('keydown',{target:view,key:'ArrowRight'});assert.notDeepEqual(camera(),reset);
checkFull();
// At 75%, dragging into the newly visible space must not hit the old limits.
$('schemaReset').onclick();wheel(100);
const movable=svg.children[3].children[0];
function xy(){
  return movable.attrs.transform.match(/translate\(([^)]+)\)/)[1].split(' ').map(Number);
}
function moveTableTo(tx,ty){
  const [px,py]=xy(),[vx,vy,vw,vh]=camera(),r=svg.getBoundingClientRect();
  const sx=r.left+(px+12-vx)*r.width/vw,sy=r.top+(py+12-vy)*r.height/vh;
  assert.equal(movable.emit('pointerdown',{clientX:sx,clientY:sy}).defaultPrevented,true);
  movable.emit('pointermove',{clientX:sx+(tx-px)*r.width/vw,clientY:sy+(ty-py)*r.height/vh});
  movable.emit('pointerup');
  const moved=xy();
  assert.ok(Math.abs(moved[0]-tx)<.001);assert.ok(Math.abs(moved[1]-ty)<.001);
}
moveTableTo(-100,-70);
moveTableTo(1100,700);
const edges=svg.children[2].children;
assert.ok(edges.some(e=>e.children[0].attrs.d.includes('1100')||e.children[0].attrs.d.includes('1340')));
for(let i=0;i<18;i++)view.emit('keydown',{target:view,key:'ArrowRight',shiftKey:true});
for(let i=0;i<12;i++)view.emit('keydown',{target:view,key:'ArrowDown',shiftKey:true});
const expanded=camera();
assert.ok(expanded[0]+expanded[2]/2>960);
assert.ok(expanded[1]+expanded[3]/2>640);
checkFull();
$('schemaReset').onclick();assert.deepEqual(xy(),[360,24]);assert.equal($('schemaZoomValue').textContent,'100%');
console.log('PASS: full canvas grid, pan at 75/100/150%, unrestricted table movement past all original bounds, expanded camera, wheel zoom, keyboard pan and reset (simulated DOM)');

// Lock state comes from the actual worker's currently exposed tables.
ctx.tables={employees:{}};ctx.level=0;ctx.graph.refresh();
const graphNodes=svg.children[3].children;
assert.equal(graphNodes.filter(n=>n.classList.contains('locked')).length,6);
assert.equal(svg.children[2].children.filter(e=>e.style.display==='none').length,8);
for(const node of graphNodes){
 const rowLayer=node.children.find(c=>c.attrs.class==='schema-node-rows');
 assert.equal(rowLayer.style.display,node.classList.contains('locked')?'none':'');
}
ctx.tables={employees:{},incidents:{},logins:{}};ctx.level=3;ctx.graph.refresh();
assert.equal(graphNodes.filter(n=>n.classList.contains('locked')).length,4);
assert.equal(svg.children[2].children.filter(e=>e.style.display!=='none').length,1);
ctx.tables={employees:{},logins:{},access_rights:{},incidents:{},audit_events:{},interviews:{},case_evidence:{}};ctx.level=11;ctx.graph.refresh();
assert.equal(graphNodes.filter(n=>n.classList.contains('locked')).length,0);
assert.equal(svg.children[2].children.filter(e=>e.style.display!=='none').length,8);
console.log('PASS: graph locks hide columns and relationships until the matching tables are available');
