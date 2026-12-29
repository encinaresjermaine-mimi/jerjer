/* ==========================================================================
   Screen: Challenge Alarm (visual configuration only — no motion detection)
   ========================================================================== */
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon → Sun
const DAY_LETTER = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };

function repeatLabel(days) {
  const s = [...days].sort().join(',');
  if (s === '0,1,2,3,4,5,6') return 'Every day';
  if (s === '1,2,3,4,5') return 'Weekdays';
  if (s === '0,6') return 'Weekends';
  if (!days.length) return 'Once';
  return DAY_ORDER.filter(d => days.includes(d)).map(d => DAY_LETTER[d]).join(', ');
}

Pages.alarm = {
  title: 'Challenge Alarm',

  render() {
    const a = alarmById(State.ui.selectedAlarm) || State.alarms[0];
    return `
      ${UI.pageHeader({
        eyebrow: `${icon('alarm', 14)} Wake up with intent`,
        title: 'Challenge Alarm',
        sub: 'Alarms that only turn off once you’ve moved. Configure your wake-up challenge below.',
        actions: UI.btn('New alarm', { ic: 'plus', variant: 'primary', action: 'al-new' }),
      })}
      <div class="grid al-layout">
        ${a ? this.editor(a) : `<div class="card">${UI.empty('alarm', 'No alarms yet', 'Create one to get started.')}</div>`}
        <div class="stack">
          ${this.list(a)}
          ${a ? this.challengePicker(a) : ''}
          <div class="note">${icon('info', 15)}<span>This screen is a visual prototype. Motion detection and real alarm playback will be added in a future build.</span></div>
        </div>
      </div>`;
  },

  editor(a) {
    const tp = U.timeParts(a.time);
    const ch = CHALLENGES[a.challenge];
    const nr = nextRing(a);
    const nextText = !a.enabled ? 'Alarm is turned off' : nr ? `Rings in ${U.humanMins(nr.mins)} · ${U.fmtDay(nr.date)}` : 'Select at least one day';
    return `<section class="card alarm-hero ${a.enabled ? '' : 'off'}">
      <div class="al-top">
        <div class="al-label">${icon('alarm', 18, 'subtle')}<span data-bind="al-label">${U.esc(a.label || 'Alarm')}</span></div>
        <div style="display:flex;align-items:center;gap:12px">
          ${a.enabled ? UI.badge('Enabled', 'green', { dot: true }) : UI.badge('Disabled', 'gray', { dot: true })}
          ${UI.toggle(a.enabled, { action: 'al-toggle', attrs: `data-id="${a.id}"`, label: 'Alarm enabled', size: 'lg' })}
        </div>
      </div>

      <div class="al-time-row">
        <div>
          <div class="al-time"><span data-bind="al-hm">${tp.hm}</span><span class="al-ampm" data-bind="al-ap">${tp.ap}</span></div>
          <div class="al-next">${icon('clock', 14)}${nextText}</div>
        </div>
        <div class="field" style="width:160px">
          <label for="al-time">Alarm time</label>
          <input class="input" id="al-time" type="time" value="${a.time}" data-change="al-time" data-input="al-time-preview">
        </div>
      </div>

      <div class="al-section">
        <div class="al-section-title"><span>Repeat · ${repeatLabel(a.days)}</span>
          <div class="presets">
            ${UI.btn('Weekdays', { size: 'sm', variant: 'ghost', action: 'al-preset', attrs: 'data-days="1,2,3,4,5"' })}
            ${UI.btn('Weekends', { size: 'sm', variant: 'ghost', action: 'al-preset', attrs: 'data-days="0,6"' })}
            ${UI.btn('Every day', { size: 'sm', variant: 'ghost', action: 'al-preset', attrs: 'data-days="0,1,2,3,4,5,6"' })}
          </div>
        </div>
        <div class="days">${DAY_ORDER.map(d => `<button type="button" class="day ${a.days.includes(d) ? 'on' : ''}" data-action="al-day" data-day="${d}" aria-pressed="${a.days.includes(d)}" title="${U.DAYS[d]}">${DAY_LETTER[d].slice(0, 2)}</button>`).join('')}</div>
      </div>

      <div class="al-section">
        <div class="al-section-title"><span>Wake-up challenge</span></div>
        <div class="challenge-box">
          <div class="challenge-visual">${a.challenge === 'jumping' ? JJ_FIGURE : icon(ch.icon, 54)}</div>
          <div>
            <div class="challenge-name">${ch.name}</div>
            <p class="challenge-desc">${ch.desc}</p>
            <div class="challenge-controls">
              ${a.challenge !== 'none' ? `<div class="stepper" role="group" aria-label="Repetitions">
                <button type="button" data-action="al-reps" data-dir="-1" aria-label="Decrease">${icon('chevron-left', 16)}</button>
                <div class="stepper-val">${a.reps}<small>${ch.unit}</small></div>
                <button type="button" data-action="al-reps" data-dir="1" aria-label="Increase">${icon('chevron-right', 16)}</button>
              </div>` : ''}
              ${a.challenge !== 'none' ? UI.btn('Preview challenge', { ic: 'play', action: 'al-preview' }) : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="al-section">
        <div class="al-section-title"><span>Details</span></div>
        <div class="form-grid">
          <div class="field"><label for="al-label">Label</label><input class="input" id="al-label" value="${U.esc(a.label)}" data-input="al-label" placeholder="Alarm name"></div>
          <div class="field"><label for="al-sound">Sound</label>
            <select class="select" id="al-sound" data-change="al-field" data-field="sound">${['Sunrise', 'Gentle chime', 'Pulse', 'Soft bells', 'Classic beep'].map(s => `<option ${s === a.sound ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label for="al-snooze">Snooze</label>
            <select class="select" id="al-snooze" data-change="al-field" data-field="snooze">${['Off', '5 min', '10 min', '15 min'].map(s => `<option ${s === a.snooze ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="field"><span class="field-label">Vibration</span>
            <div class="row-between" style="height:40px;padding:0 12px;border:1px solid var(--border-2);border-radius:10px;background:var(--surface-2)">
              <span style="display:flex;gap:8px;align-items:center;font-size:13px" class="muted">${icon('vibrate', 15)}Vibrate</span>
              ${UI.toggle(a.vibrate, { action: 'al-vibrate', label: 'Vibrate' })}
            </div></div>
        </div>
      </div>

      <div class="al-section row-between">
        ${UI.btn('Delete alarm', { ic: 'trash', variant: 'danger', action: 'al-delete' })}
        ${UI.btn('Save alarm', { ic: 'check', variant: 'primary', action: 'al-save' })}
      </div>
    </section>`;
  },

  list(sel) {
    const rows = [...State.alarms].sort((x, y) => x.time.localeCompare(y.time)).map(a => {
      const tp = U.timeParts(a.time);
      const ch = CHALLENGES[a.challenge];
      return `<div class="alarm-row ${a.enabled ? '' : 'off'} ${sel && sel.id === a.id ? 'selected' : ''}" role="button" tabindex="0" data-action="al-select" data-id="${a.id}">
        <div class="ar-main">
          <div class="ar-time">${tp.hm}<small>${tp.ap}</small></div>
          <div class="ar-label">${U.esc(a.label)} · ${repeatLabel(a.days)}</div>
        </div>
        <span class="icon-tile sm ${a.enabled && a.challenge !== 'none' ? 't-green' : ''}" title="${ch.name}">${icon(ch.icon, 15)}</span>
        ${UI.toggle(a.enabled, { action: 'al-toggle', attrs: `data-id="${a.id}"`, label: 'Enable alarm' })}
      </div>`;
    }).join('');
    return UI.card({ title: 'Your alarms', ic: 'alarm', sub: `${State.alarms.filter(a => a.enabled).length} of ${State.alarms.length} enabled`, body: rows });
  },

  challengePicker(a) {
    return UI.card({
      title: 'Challenge type', ic: 'zap', sub: 'How you’ll prove you’re awake',
      body: `<div class="ch-grid">${Object.entries(CHALLENGES).filter(([k]) => k !== 'none').concat([['none', CHALLENGES.none]]).map(([k, c]) => `
        <button type="button" class="ch-opt ${a.challenge === k ? 'active' : ''}" data-action="al-challenge" data-value="${k}">
          <span class="icon-tile sm">${icon(c.icon, 15)}</span>
          <div style="min-width:0"><div class="ch-opt-name">${c.name}</div><div class="ch-opt-sub">${c.unit ? `${c.min}–${c.max} ${c.unit}` : 'Tap to dismiss'}</div></div>
        </button>`).join('')}</div>`,
    });
  },
};

function selAlarm() { return alarmById(State.ui.selectedAlarm); }

Object.assign(Actions, {
  'al-select'(el) { State.ui.selectedAlarm = el.dataset.id; App.render(); },
  'al-toggle'(el, e) {
    e.stopPropagation();
    const a = alarmById(el.dataset.id);
    a.enabled = !a.enabled;
    UI.toast(a.enabled ? `Alarm on · ${U.time12(a.time)}` : 'Alarm turned off', a.enabled ? 'alarm' : 'info');
    App.render();
  },
  'al-day'(el) {
    const a = selAlarm(); const d = Number(el.dataset.day);
    a.days = a.days.includes(d) ? a.days.filter(x => x !== d) : [...a.days, d];
    App.render();
  },
  'al-preset'(el) { selAlarm().days = el.dataset.days.split(',').map(Number); App.render(); },
  'al-challenge'(el) {
    const a = selAlarm(); const c = CHALLENGES[el.dataset.value];
    a.challenge = el.dataset.value;
    a.reps = c.unit ? Math.min(c.max, Math.max(c.min, a.reps || c.min * 2)) : 0;
    App.render();
  },
  'al-reps'(el) {
    const a = selAlarm(); const c = CHALLENGES[a.challenge];
    a.reps = Math.min(c.max, Math.max(c.min, a.reps + c.step * Number(el.dataset.dir)));
    App.render();
  },
  'al-time-preview'(el) {
    if (!el.value) return;
    const tp = U.timeParts(el.value);
    document.querySelector('[data-bind="al-hm"]').textContent = tp.hm;
    document.querySelector('[data-bind="al-ap"]').textContent = tp.ap;
  },
  'al-time'(el) { if (el.value) { selAlarm().time = el.value; App.render(); } },
  'al-label'(el) {
    selAlarm().label = el.value;
    document.querySelector('[data-bind="al-label"]').textContent = el.value || 'Alarm';
  },
  'al-field'(el) { selAlarm()[el.dataset.field] = el.value; },
  'al-vibrate'(el) { const a = selAlarm(); a.vibrate = !a.vibrate; el.classList.toggle('on', a.vibrate); },
  'al-save'() {
    const a = selAlarm();
    UI.toast(`“${U.esc(a.label || 'Alarm')}” saved · ${U.time12(a.time)} · ${repeatLabel(a.days)}`, 'alarm');
    App.render();
  },
  'al-delete'() {
    const a = selAlarm();
    State.alarms = State.alarms.filter(x => x.id !== a.id);
    State.ui.selectedAlarm = State.alarms[0] && State.alarms[0].id;
    UI.toast('Alarm deleted', 'trash');
    App.render();
  },
  'al-new'() {
    const a = { id: U.uid('a'), time: '06:00', label: 'New alarm', days: [1, 2, 3, 4, 5], enabled: true, challenge: 'jumping', reps: 20, sound: 'Sunrise', snooze: 'Off', vibrate: true };
    State.alarms.push(a);
    State.ui.selectedAlarm = a.id;
    UI.toast('New alarm created — customize it below', 'alarm');
    App.render();
  },

  'al-preview'() {
    const a = selAlarm();
    const c = CHALLENGES[a.challenge];
    let count = 0;
    const tp = U.timeParts(a.time);
    const overlay = UI.modal({
      title: 'Challenge preview', sub: 'A simulation of what you’ll see when the alarm rings.', ic: 'play', size: 'sm', footer: false,
      body: `<div class="sim" id="sim">
        <div class="sim-time">${tp.hm} ${tp.ap} · ${U.esc(a.label)}</div>
        <div class="sim-title">${c.name}</div>
        <div id="sim-ring">${UI.ring(0, { size: 180, stroke: 12, value: `0<span class="subtle" style="font-size:18px">/${a.reps}</span>`, sub: c.unit })}</div>
        ${a.challenge === 'jumping' ? `<div style="color:var(--accent)">${JJ_FIGURE}</div>` : ''}
        <div style="display:flex;gap:8px;width:100%" id="sim-actions">
          <button type="button" class="btn btn-primary" style="flex:1" id="sim-btn">${icon('plus', 16)}Simulate 1 ${c.unit.replace(/s$/, '')}</button>
          <button type="button" class="btn btn-secondary" id="sim-finish">Complete</button>
        </div>
        <button type="button" class="btn btn-ghost btn-block" data-modal-close>Close preview</button>
      </div>`,
    });
    const updateSim = nextCount => {
      count = Math.min(a.reps, nextCount);
      const done = count >= a.reps;
      const fg = overlay.querySelector('.ring-fg');
      const circ = parseFloat(fg.getAttribute('stroke-dasharray'));
      fg.style.animation = 'none';
      fg.style.strokeDashoffset = circ * (1 - count / a.reps);
      overlay.querySelector('.ring-value').innerHTML = done ? icon('check', 44) : `${count}<span class="subtle" style="font-size:18px">/${a.reps}</span>`;
      overlay.querySelector('.ring-sub').textContent = done ? 'Alarm dismissed' : c.unit;
      if (done) {
        const actions = overlay.querySelector('#sim-actions');
        if (actions) actions.outerHTML = `<div class="badge t-green" style="height:30px;padding:0 14px;font-size:13px">${icon('sparkles', 14)}Good morning! You’re up and moving.</div>`;
      }
    };
    overlay.querySelector('#sim-btn').addEventListener('click', () => updateSim(count + 1));
    overlay.querySelector('#sim-finish').addEventListener('click', () => updateSim(a.reps));
  },
});
