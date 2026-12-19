'use strict';
// Deterministic Web Audio / Web Animations models, without external browser dependencies.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'blackout-effects.js'),'utf8');
const main=fs.readFileSync(path.join(__dirname,'investigation-v258-study.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'investigation-v258-study.css'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
assert.ok(html.indexOf('blackout-effects.js')<html.indexOf('investigation-v258-study.js'));
assert.match(html,/id="soundToggle"/);
assert.match(html,/Running…/);
assert.match(html, /id="soundVolume" type="range" min="0" max="100" step="1" value="70"/);
assert.match(css, /#step021 #results tbody tr:hover td\s*\{\s*background:var\(--result-hover\)/);
assert.match(css, /#step03 #preview tbody tr:hover td\s*\{\s*background:color-mix\(in srgb,var\(--data-select\)/);
assert.match(css, /#guide summary::before\{content:'\(\+\) '/);
assert.match(css, /#guide details\[open\] summary::before\{content:'\(−\) '/);
const weightModel=vm.runInNewContext(src.slice(src.indexOf('  function clickWeight'),src.indexOf('  function nextClick'))+';clickWeight');
assert.deepEqual([0,1,2,3,4,50].map(weightModel),[0,.1,.4,1,1,1]);
const {cues,boost}=vm.runInNewContext(src.slice(src.indexOf('  const cues ='),src.indexOf('  const clicks ='))+';({cues,boost:7})');
let maxEnvelope=0;
for(const [name,notes] of Object.entries(cues)){
  const knots=notes.flatMap(([,o,d])=>[o,o+.012,o+d,o+d+.01]);
  for(const time of knots){
    const sum=notes.reduce((n,[,o,d,p])=>{
      const t=time-o;
      if(t<0||t>d+.01)return n;
      if(t<=.012)return n+.0001*Math.pow(p*boost/.0001,t/.012);
      if(t<=d)return n+p*boost*Math.pow(.0001/(p*boost),(t-.012)/(d-.012));
      return n+.0001;
    },0);
    maxEnvelope=Math.max(maxEnvelope,sum);
    assert.ok(sum<1,'Potential clipping at 100%: '+name+' '+sum);
  }
}
console.log('PASS: conservative maximum combined cue envelope at 100% = '+maxEnvelope.toFixed(3));
function build(storage=new Map(), reduced=false) {
  const events={}, elements={}, gains=[],oscillators=[],contexts=[], animations=[];
  function element(id) {
    return elements[id] ||= {id,dataset:{},attrs:{},style:{},hidden:false,inert:false,
      setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this[k]=v},
      getBoundingClientRect(){return {height:this.hidden?0:100}},
      animate(frames,options){ const a={frames,options,cancel(){this.cancelled=true}}; animations.push(a);return a; }};
  }
  class AudioContext {
    constructor(){this.state='suspended';this.currentTime=1;this.destination={};contexts.push(this)}
    resume(){this.state='running';return Promise.resolve()}
    createGain(){const g={peaks:[],gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(value){g.peaks.push(value)}},connect(){},disconnect(){}};gains.push(g);return g}
    createOscillator(){const o={frequency:{},connect(){},disconnect(){},start(t){this.started=t},stop(t){this.stopped=t??true}};oscillators.push(o);return o}
  }
  const doc={getElementById:element,addEventListener(k,v){events[k]=v}};
  let randomSeed=87213, randomIndex=0;
  const deterministicMath=Object.create(Math);
  deterministicMath.random=()=>{if(randomIndex++===0)return 0;randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296;};
  const ctx=vm.createContext({document:doc,AudioContext,Math:deterministicMath,matchMedia:()=>({matches:reduced}),
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
  vm.runInContext(src,ctx);
  const api=ctx.BlackoutEffects;api.init();
  return {api,events,element,storage,gains,oscillators,contexts,animations,doc};
}
(async()=>{
  let t=build();
  const sound=t.element('soundToggle');
  assert.equal(sound.attrs['aria-pressed'],'true');
  assert.equal(t.element('soundVolume').value,'70');
  assert.equal(t.element('soundVolumeValue').textContent,'70%');
  assert.equal(t.contexts.length,0);
  t.api.play('success');assert.equal(t.oscillators.length,0);
  t.events.click({isTrusted:false,target:{closest:()=>({id:'themeToggle',closest:()=>null})}});
  assert.equal(t.contexts.length,0);
  t.events.click({isTrusted:true,target:{closest:()=>({id:'themeToggle',closest:()=>null})}});
  assert.equal(t.contexts.length,1);assert.equal(t.gains[0].gain.value,.7);
  assert.equal(t.oscillators.length,1);
  assert.ok(Math.abs(t.gains[1].peaks[0] - .315) < .000001);
  t.api.play('success');assert.equal(t.oscillators.length,4);
  assert.ok(Math.abs(t.gains[2].peaks[0] - .91) < .000001);
  t.api.play('error');assert.equal(t.oscillators.length,6);
  t.api.play('mission');assert.equal(t.oscillators.length,9);
  t.api.play('unlock');assert.equal(t.oscillators.length,13);
  t.api.play('restart');assert.equal(t.oscillators.length,16);
  t.api.play('complete');assert.equal(t.oscillators.length,20);
  sound.click();assert.equal(sound.attrs['aria-pressed'],'false');
  assert.equal(t.gains[0].gain.value,0); assert.equal(t.storage.get('cyberSoundBlackoutV1'),'off');
  assert.equal(t.oscillators.at(-1).stopped,true);
  t.api.play('success');assert.equal(t.oscillators.length,20);
  t=build(t.storage);assert.equal(t.element('soundToggle').attrs['aria-pressed'],'false');
  t.events.keydown({isTrusted:true,repeat:false});assert.equal(t.contexts.length,0);
  t.element('soundToggle').click();assert.equal(t.gains[0].gain.value,.7);
  assert.equal(t.storage.get('cyberSoundBlackoutV1'),'on');assert.equal(t.oscillators.length,1);
  // Opening and closing panels both exercise the real delegated click handler.
  // Distinguish the complete sounds by the number, pitch and timbre of their notes.
  const patterns=[];
  for(let i=0;i<120;i++){
    const before=t.oscillators.length;
    const target={id:'',className:'panel-disclosure',expanded:i%2===0,closest:()=>null};
    t.events.click({isTrusted:true,target:{closest:()=>target}});
    const fresh=t.oscillators.slice(before);
    patterns.push(fresh.map(o=>o.frequency.value+':'+o.type).join(','));
  }
  assert.equal(new Set(patterns).size,5);
  assert.ok(patterns.every((pattern,i)=>i===0||pattern!==patterns[i-1]));
  assert.ok(patterns.includes('380:triangle'));
  assert.ok(patterns.includes('1020:square,1020:square'));
  assert.ok(patterns.includes('1530:sine,660:triangle'));
  assert.ok(patterns.includes('520:triangle,1120:sine'));
  assert.ok(patterns.includes('740:sine,740:sine,740:sine'));
  // Lower recency weights still allow a return before a full rotation.
  assert.ok(patterns.some((pattern,i)=>i>=2&&pattern===patterns[i-2]));
  assert.ok(patterns.some((pattern,i)=>i>=3&&pattern===patterns[i-3]));
  const slider=t.element('soundVolume'),toggle=t.element('soundToggle');
  slider.value='37'; slider.input();assert.equal(t.gains[0].gain.value,.37);
  assert.equal(t.element('soundVolumeValue').textContent,'37%');
  assert.equal(t.storage.get('cyberSoundVolumeBlackoutV1'),'37');
  const beforePreview=t.oscillators.length;slider.change();assert.ok(t.oscillators.length>beforePreview);
  toggle.click();assert.equal(t.gains[0].gain.value,0);assert.equal(slider.value,'37');
  slider.value='62';slider.input();slider.change();assert.equal(t.gains[0].gain.value,0);
  assert.equal(toggle.attrs['aria-pressed'],'false');
  t=build(t.storage);assert.equal(t.element('soundVolume').value,'62');
  assert.equal(t.element('soundToggle').attrs['aria-pressed'],'false');
  t.element('soundToggle').click();assert.equal(t.gains[0].gain.value,.62);
  t.element('soundVolume').value='0';t.element('soundVolume').input();
  assert.equal(t.gains[0].gain.value,0);assert.equal(t.element('soundToggle').attrs['aria-pressed'],'false');
  t.element('soundToggle').click();assert.equal(t.gains[0].gain.value,.62);
  assert.equal(t.element('soundVolume').value,'62');
  assert.equal(build(new Map([['cyberSoundVolumeBlackoutV1','invalid']])).element('soundVolume').value,'70');
  const button=t.element('runBtn'); t.api.running(true); assert.equal(button.attrs['aria-busy'],'true');
  t.api.running(false);assert.equal(button.dataset.running,'false');
  const body=t.element('body'); body.hidden=true;
  t.api.panel(body,true,true);assert.equal(body.hidden,false);
  let a=t.animations.at(-1);assert.equal(a.frames[0].height,'0px');assert.equal(a.frames[1].height,'100px');a.onfinish();
  assert.equal(body.style.overflow,''); assert.equal(body.inert,false);
  t.api.panel(body,false,true);a=t.animations.at(-1);assert.equal(body.inert,true);
  assert.equal(body.hidden,false);a.onfinish();assert.equal(body.hidden,true);
  t.api.panel(body,true,true);a=t.animations.at(-1);
  t.api.panel(body,false,false);assert.equal(a.cancelled,true);assert.equal(body.hidden,true);
  a.onfinish();assert.equal(body.hidden,true); // old callbacks cannot change newer state
  const count=t.animations.length;t.api.mission();assert.equal(t.animations.length,count+4);
  const reduced=build(new Map(),true);reduced.api.mission();
  reduced.api.panel(reduced.element('body'),false,true);
  assert.equal(reduced.animations.length,0);assert.equal(reduced.element('body').hidden,true);
  let changed=0;reduced.api.theme(()=>changed++);assert.equal(changed,1);
  // Integration points: a new mission cue requires explicit Next; no sound on boot/reconnect.
  assert.match(main,/enteringMission = false/);
  assert.match(main,/if \(enteringMission\) \{[\s\S]*?data\.newlyUnlocked\?\.length \? 'unlock' : 'mission'/);
  assert.match(main,/else if \(solved\) start\(\$\('query'\)\.value, true, true\)/);
  assert.match(main,/if \(restartDialog\.returnValue !== 'yes'\) return;\s*globalThis\.BlackoutEffects\?\.play\('restart'\)/);
  console.log('PASS: gesture-only sound, 70% default, 7x cue gain, five distinct weighted clicks with gradual recency recovery and no immediate repetition, bracketed guide markers, live/persisted level and mute, zero-volume recovery, themed result hover, running indicator, panel transitions and reduced motion; next/restart integration');
})().catch(e=>{console.error(e);process.exitCode=1;});
