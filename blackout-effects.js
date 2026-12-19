/* Original, optional interface effects. No external audio, assets or network calls. */
(() => {
  'use strict';
  const soundKey = 'cyberSoundBlackoutV1';
  const volumeKey = 'cyberSoundVolumeBlackoutV1';
  const defaultVolume = 70;
  const cueBoost = 7; // Boost cue envelopes; the user volume remains 0–100%.
  let volumePercent = defaultVolume;
  try {
    const saved = localStorage.getItem(volumeKey);
    if (saved !== null && saved.trim() !== '' && Number.isFinite(Number(saved))) {
      volumePercent = Math.min(100, Math.max(0, Math.round(Number(saved))));
    }
  } catch (_) {}
  let lastNonzero = volumePercent || defaultVolume;
  let enabled = true;
  try { enabled = localStorage.getItem(soundKey) !== 'off'; } catch (_) {}
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
  let context, master, pending, sequence = 0;
  const voices = new Set();
  const cues = {
    // Five distinct rhythms and timbres.
    click: [[380,0,.085,.045,'triangle']],
    clickDouble: [[1020,0,.045,.055,'square'],[1020,.080,.045,.045,'square']],
    clickDown: [[1530,0,.070,.050,'sine'],[660,.061,.095,.050,'triangle']],
    clickUp: [[520,0,.065,.045,'triangle'],[1120,.058,.075,.045,'sine']],
    clickTriple: [[740,0,.032,.050,'sine'],[740,.052,.032,.040,'sine'],[740,.104,.040,.035,'sine']],
    success: [[523,0,.10,.13],[659,.065,.11,.13],[784,.14,.16,.12]],
    error: [[260,0,.12,.10,'triangle'],[196,.09,.15,.075,'triangle']],
    mission: [[392,0,.10,.11],[587,.09,.13,.11],[698,.20,.16,.10]],
    unlock: [[392,0,.075,.09],[587,.085,.09,.10],[880,.18,.12,.11],[1175,.29,.12,.07]],
    restart: [[660,0,.085,.085],[440,.08,.10,.085],[330,.18,.12,.08]],
    complete: [[523,0,.14,.12],[659,.11,.14,.11],[784,.22,.15,.11],[1047,.34,.23,.09]]
  };
  const clicks = ['click', 'clickDouble', 'clickDown', 'clickUp', 'clickTriple'];
  const lastPlayed = new Map();
  let clickNumber = 0;
  function audible() { return enabled && volumePercent > 0; }
  function clickWeight(interveningClicks) {
    // Relative weights: no direct repeat, a small chance after one or two
    // intervening clicks, and full weight again after three or more.
    return interveningClicks <= 0 ? 0 : interveningClicks === 1 ? .10 : interveningClicks === 2 ? .40 : 1;
  }
  function nextClick() {
    const weighted = clicks.map(name => ({
      name, weight: lastPlayed.has(name) ? clickWeight(clickNumber - lastPlayed.get(name) - 1) : 1
    })).filter(entry => entry.weight > 0);
    const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
    let draw = Math.random() * total;
    let selected = weighted[weighted.length - 1].name;
    for (const entry of weighted) {
      draw -= entry.weight;
      if (draw < 0) { selected = entry.name; break; }
    }
    lastPlayed.set(selected, clickNumber++);
    return selected;
  }
  function unlockAudio() {
    if (!audible() || !Audio) return;
    try {
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = volumePercent / 100;
        master.connect(context.destination);
      }
      if (context.state === 'running') return;
      if (!pending) {
        pending = Promise.resolve(context.resume()).catch(() => {}).finally(() => { pending = null; });
      }
      return pending;
    } catch (_) { return; }
  }
  function stopVoices() {
    for (const voice of voices) {
      try { voice.stop(); } catch (_) {}
    }
    voices.clear();
  }
  function play(name) {
    if (!audible() || !cues[name] || !context) return;
    if (name === 'click') name = nextClick();
    const token = ++sequence;
    const output = () => {
      if (!audible() || token !== sequence || context.state !== 'running') return;
      try {
        stopVoices();
        const t = context.currentTime + .008;
        for (const [frequency, offset, duration, peak, type='sine'] of cues[name]) {
          const osc = context.createOscillator(), envelope = context.createGain();
          osc.type = type;
          osc.frequency.value = frequency;
          const start = t + offset;
          envelope.gain.setValueAtTime(.0001, start);
          envelope.gain.exponentialRampToValueAtTime(peak * cueBoost, start + .012);
          envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
          osc.connect(envelope); envelope.connect(master);
          voices.add(osc);
          osc.onended = () => { voices.delete(osc); osc.disconnect(); envelope.disconnect(); };
          osc.start(start); osc.stop(start + duration + .01);
        }
      } catch (_) { /* Audio is decorative; it must never block the game. */ }
    };
    if (context.state === 'running') output();
    else if (pending) pending.then(output);
  }
  function renderSound() {
    const button = document.getElementById('soundToggle');
    const on = audible();
    button.setAttribute('aria-pressed', String(on));
    button.dataset.muted = String(!on);
    button.title = (on ? 'Mute sound' : 'Enable sound') + ' (' + volumePercent + '%)';
    button.setAttribute('aria-label', 'Sound effects');
    const slider = document.getElementById('soundVolume');
    slider.value = String(volumePercent);
    slider.setAttribute('aria-valuetext', volumePercent + ' percent');
    document.getElementById('soundVolumeValue').textContent = volumePercent + '%';
  }
  function applyVolume() {
    if (master) master.gain.value = audible() ? volumePercent / 100 : 0;
    if (!audible()) {
      ++sequence;
      stopVoices();
    }
  }
  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    volumePercent = Math.min(100, Math.max(0, Math.round(value)));
    if (volumePercent > 0) lastNonzero = volumePercent;
    try { localStorage.setItem(volumeKey, String(volumePercent)); } catch (_) {}
    applyVolume();
    renderSound();
  }
  function toggleSound() {
    // Muting preserves the chosen level. At zero, the sound button restores the last audible level.
    const on = !audible();
    enabled = on;
    if (on && volumePercent === 0) setVolume(lastNonzero);
    ++sequence;
    try { localStorage.setItem(soundKey, enabled ? 'on' : 'off'); } catch (_) {}
    applyVolume();
    if (on) {
      unlockAudio();
      play('click');
    }
    renderSound();
  }
  function init() {
    renderSound();
    document.getElementById('soundToggle').addEventListener('click', toggleSound);
    const slider = document.getElementById('soundVolume');
    slider.addEventListener('input', () => setVolume(Number(slider.value)));
    // Preview only when the adjustment ends, not once per pixel of dragging.
    slider.addEventListener('change', () => {
      if (audible()) { unlockAudio(); play('click'); }
    });
    // Browser autoplay rules: context is created/resumed only on a user gesture.
    document.addEventListener('keydown', event => { if (event.isTrusted && !event.repeat) unlockAudio(); }, true);
    document.addEventListener('click', event => {
      if (!event.isTrusted) return;
      const button = event.target.closest?.('button, summary');
      if (!button || button.disabled || button.id === 'soundToggle') return;
      unlockAudio();
      // These actions get distinct outcome sounds instead of a competing tick.
      if (['runBtn','nextBtn'].includes(button.id) ||
          button.closest('#restartConfirm, #accusationForm')) return;
      play('click');
    }, true);
  }
  const motionOff = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const panels = new WeakMap();
  function panel(body, expanded, animate) {
    const previous = panels.get(body);
    const moving = !!previous;
    const oldHeight = !body.hidden && body.getBoundingClientRect ? body.getBoundingClientRect().height : 0;
    if (previous) { previous.cancel(); panels.delete(body); }
    body.style.overflow = '';
    if (!animate || motionOff() || !body.animate || (!moving && body.hidden === !expanded)) {
      body.hidden = !expanded; body.inert = !expanded;
      return;
    }
    body.hidden = false;
    body.inert = !expanded;
    const targetHeight = expanded ? body.getBoundingClientRect().height : 0;
    body.style.overflow = 'clip';
    const animation = body.animate([
      {height: oldHeight+'px', opacity: oldHeight === 0 ? 0 : 1},
      {height: targetHeight+'px', opacity: expanded ? 1 : 0}
    ], {duration: 200, easing: 'cubic-bezier(.2,.7,.25,1)', fill:'both'});
    panels.set(body, animation);
    animation.onfinish = () => {
      if (panels.get(body) !== animation) return;
      panels.delete(body);
      body.hidden = !expanded; body.inert = !expanded;
      body.style.overflow = '';
      animation.cancel();
    };
  }
  function mission() {
    if (motionOff()) return;
    for (const id of ['missionTag','missionTitle','story','objective']) {
      const element = document.getElementById(id);
      if (element?.animate) element.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
    }
  }
  function running(active) {
    const button = document.getElementById('runBtn');
    button.dataset.running = String(active);
    button.setAttribute('aria-busy',String(active));
  }
  let transition;
  function theme(apply) {
    if (motionOff() || !document.startViewTransition) { apply(); return; }
    try {
      transition?.skipTransition();
      transition = document.startViewTransition(apply);
      transition.ready.catch(() => {});
      transition.finished.catch(() => {});
    } catch (_) { apply(); }
  }
  globalThis.BlackoutEffects = {init, play, panel, mission, running, theme};
})();
