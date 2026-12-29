/* ==========================================================================
   Screen: Reminders — deadlines, events, bills
   ========================================================================== */
Pages.reminders = {
  title: 'Reminders',

  render() {
    const tab = State.ui.remTab;
    const active = State.reminders.filter(r => U.daysUntil(r.date) >= 0);
    const count = type => active.filter(r => !r.done && (type === 'all' || r.type === type)).length;
    const list = active
      .filter(r => tab === 'all' || r.type === tab)
      .sort((a, b) => (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')));

    const groups = [
      { title: 'This week', items: list.filter(r => U.daysUntil(r.date) <= 7) },
      { title: 'Next two weeks', items: list.filter(r => U.daysUntil(r.date) > 7 && U.daysUntil(r.date) <= 21) },
      { title: 'Later', items: list.filter(r => U.daysUntil(r.date) > 21) },
    ].filter(g => g.items.length);

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('bell', 14)} Stay ahead`,
        title: 'Reminders',
        sub: 'Upcoming deadlines, important events and bills — with advance alerts so nothing sneaks up on you.',
        actions: UI.btn('Add reminder', { ic: 'plus', variant: 'primary', action: 'add-reminder' }),
      })}

      <div class="toolbar">
        ${UI.seg('remTab', [
          { value: 'all', label: 'All', count: count('all') },
          { value: 'deadline', label: 'Deadlines', ic: 'flag', count: count('deadline') },
          { value: 'event', label: 'Events', ic: 'star', count: count('event') },
          { value: 'bill', label: 'Bills', ic: 'receipt', count: count('bill') },
          { value: 'personal', label: 'Personal', ic: 'bell', count: count('personal') },
        ], tab)}
      </div>

      <div class="split-layout">
        <div>
          ${groups.length ? groups.map(g => `
            <section class="rem-group">
              <div class="rem-group-title"><span>${g.title}</span><span>${g.items.length}</span></div>
              ${g.items.map(r => this.item(r)).join('')}
            </section>`).join('') : `<div class="card">${UI.empty('bell', 'No reminders here', 'Add a reminder to start tracking it.')}</div>`}
        </div>
        <div class="stack">
          ${this.nextUp()}
          ${this.priorityCard(active)}
          ${this.advanceCard()}
        </div>
      </div>`;
  },

  item(r) {
    const d = U.parse(r.date);
    const days = U.daysUntil(r.date);
    const type = REMINDER_TYPES[r.type];
    const cat = CATEGORIES[r.category];
    return `<article class="rem-card ${r.done ? 'done' : ''}">
      <div class="date-block ${days <= 2 && !r.done ? 'soon' : ''}">
        <div class="db-m">${U.MON[d.getMonth()]}</div>
        <div class="db-d">${d.getDate()}</div>
      </div>
      <div class="rem-main">
        <div class="rem-top">
          <div style="min-width:0">
            <div class="rem-title">${U.esc(r.title)}</div>
            <div class="rem-meta">
              <span>${icon(type.icon, 13)}${type.label}</span>
              <span>${icon('clock', 13)}${U.DAY[d.getDay()]} · ${U.time12(r.time)}</span>
              <span class="cat-tag t-${cat.tone}"><i></i>${cat.label}</span>
              <span>${U.relDay(r.date)}</span>
            </div>
          </div>
          ${UI.prio(r.priority)}
        </div>
        ${r.note ? `<div class="rem-note">${U.esc(r.note)}</div>` : ''}
        <div class="row-between" style="margin-top:2px;align-items:flex-end">
          <div class="adv-chips">${r.advance.map(a => `<span class="adv-chip">${icon('bell', 11)}${a}</span>`).join('') || '<span class="adv-chip">No advance alerts</span>'}</div>
          <div class="rem-side">
            ${UI.iconBtn(r.done ? 'repeat' : 'check', { action: 'rem-done', attrs: `data-id="${r.id}"`, label: r.done ? 'Restore' : 'Mark done', cls: 'sm', size: 15 })}
            ${UI.iconBtn('trash', { action: 'rem-delete', attrs: `data-id="${r.id}"`, label: 'Delete', cls: 'sm', size: 15 })}
          </div>
        </div>
      </div>
    </article>`;
  },

  nextUp() {
    const r = State.reminders
      .filter(x => !x.done && x.priority === 'high' && U.daysUntil(x.date) >= 0)
      .sort((a, b) => (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')))[0];
    if (!r) return UI.card({ title: 'Next important', ic: 'flag', body: '<p class="subtle">No high-priority items ahead.</p>' });
    const target = U.parse(r.date);
    if (r.time) { const [h, m] = r.time.split(':').map(Number); target.setHours(h, m); }
    const mins = Math.max(0, Math.floor((target - new Date()) / 60000));
    return UI.card({
      title: 'Next important', ic: 'flag',
      body: `${UI.badge(REMINDER_TYPES[r.type].label, 'red', { ic: REMINDER_TYPES[r.type].icon })}
        <div class="next-title">${U.esc(r.title)}</div>
        <div class="subtle" style="font-size:12.5px;margin-top:3px">${U.fmtDay(U.parse(r.date))} · ${U.time12(r.time)}</div>
        <div class="countdown">
          <div class="cd-unit"><div class="cd-num">${Math.floor(mins / 1440)}</div><div class="cd-lbl">days</div></div>
          <div class="cd-unit"><div class="cd-num">${Math.floor((mins % 1440) / 60)}</div><div class="cd-lbl">hours</div></div>
          <div class="cd-unit"><div class="cd-num">${mins % 60}</div><div class="cd-lbl">minutes</div></div>
        </div>`,
    });
  },

  priorityCard(active) {
    const open = active.filter(r => !r.done);
    const n = p => open.filter(r => r.priority === p).length;
    return UI.card({
      title: 'By priority', ic: 'alert',
      body: `<div class="prio-summary">
        ${['high', 'medium', 'low'].map(p => `<div>${UI.prio(p)}<div class="v" style="margin-top:6px">${n(p)}</div></div>`).join('')}
      </div>`,
    });
  },

  advanceCard() {
    const a = State.settings.advance;
    const row = (key, title, desc) => `<div class="set-row">
      <div><div class="set-title">${title}</div><div class="set-desc">${desc}</div></div>
      ${UI.toggle(a[key], { action: 'toggle-setting', attrs: `data-path="advance.${key}"`, label: title })}
    </div>`;
    return UI.card({
      title: 'Advance reminder defaults', ic: 'settings', sub: 'Applied to new reminders',
      body: row('weekBefore', '1 week before', 'For deadlines and events')
        + row('dayBefore', '1 day before', 'Evening heads-up at 8:00 PM')
        + row('hourBefore', '1 hour before', 'Final nudge before it starts')
        + row('digest', 'Morning digest', 'Summary of the day at 6:00 AM'),
    });
  },
};

Object.assign(Actions, {
  'rem-done'(el) {
    const r = State.reminders.find(x => x.id === el.dataset.id);
    r.done = !r.done;
    UI.toast(r.done ? 'Reminder marked as done' : 'Reminder restored', r.done ? 'check-circle' : 'repeat');
    App.render();
  },
  'rem-delete'(el) {
    const i = State.reminders.findIndex(x => x.id === el.dataset.id);
    const [r] = State.reminders.splice(i, 1);
    UI.toast(`Deleted “${U.esc(r.title)}”`, 'trash');
    App.render();
  },
});
