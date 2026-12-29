/* ==========================================================================
   Screen: My Schedule — daily timeline & weekly planner
   ========================================================================== */
Pages.schedule = {
  title: 'My Schedule',

  render() {
    const ui = State.ui;
    const date = U.parse(ui.scheduleDate);
    const isDay = ui.scheduleView === 'day';
    const tIso = U.todayIso();

    const scope = isDay
      ? tasksOn(ui.scheduleDate)
      : State.tasks.filter(t => {
          const ws = U.iso(U.startOfWeek(date)), we = U.iso(U.addDays(U.startOfWeek(date), 6));
          return t.date >= ws && t.date <= we;
        });
    const st = statsFor(scope);

    let label;
    if (isDay) {
      label = `${U.fmtDay(date)}${ui.scheduleDate === tIso ? UI.badge('Today', 'green') : ''}`;
    } else {
      const ws = U.startOfWeek(date), we = U.addDays(ws, 6);
      label = `${U.fmtShort(ws)} – ${U.fmtShort(we)}, ${we.getFullYear()}`;
    }

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('calendar', 14)} Planner`,
        title: 'My Schedule',
        sub: 'Plan your days, protect your focus time and track every commitment.',
        actions: UI.btn('Add task', { ic: 'plus', variant: 'primary', action: 'add-task' }),
      })}

      <div class="toolbar">
        <div class="toolbar-left">
          ${UI.seg('scheduleView', [{ value: 'day', label: 'Day', ic: 'list' }, { value: 'week', label: 'Week', ic: 'calendar' }].map(x => ({ ...x, ic: x.value === 'day' ? 'clock' : 'calendar' })), ui.scheduleView)}
          <div class="date-nav">
            ${UI.iconBtn('chevron-left', { action: 'sch-shift', attrs: 'data-dir="-1"', label: 'Previous', cls: 'bordered' })}
            <span class="date-label">${label}</span>
            ${UI.iconBtn('chevron-right', { action: 'sch-shift', attrs: 'data-dir="1"', label: 'Next', cls: 'bordered' })}
            ${ui.scheduleDate !== tIso ? UI.btn('Today', { size: 'sm', variant: 'ghost', action: 'sch-today' }) : ''}
          </div>
        </div>
        ${UI.chips('scheduleFilter', [
          { value: 'all', label: 'All', count: st.total },
          { value: 'completed', label: 'Completed', count: st.completed },
          { value: 'pending', label: 'Pending', count: st.pending },
          { value: 'skipped', label: 'Skipped', count: st.skipped },
          ...(st.rescheduled ? [{ value: 'rescheduled', label: 'Rescheduled', count: st.rescheduled }] : []),
        ], ui.scheduleFilter)}
      </div>

      ${isDay
        ? `<div class="split-layout">
            <div>${this.timeline(scope)}</div>
            <div class="stack">${this.daySummary(st)}${this.deadlines()}${this.categoryBalance(scope)}</div>
          </div>`
        : this.week(date)}`;
  },

  filter(list) {
    const f = State.ui.scheduleFilter;
    return f === 'all' ? list : list.filter(t => t.status === f);
  },

  timeline(all) {
    const list = this.filter(all);
    if (!list.length) {
      return `<div class="card">${UI.empty('calendar', all.length ? 'No matching activities' : 'Nothing scheduled',
        all.length ? 'Try a different filter to see more of this day.' : 'This day is open — add a task to plan it.')}
        <div style="display:flex;justify-content:center;padding-bottom:24px">${UI.btn('Add task', { ic: 'plus', action: 'add-task', attrs: `data-date="${State.ui.scheduleDate}"` })}</div></div>`;
    }
    const isToday = State.ui.scheduleDate === U.todayIso();
    const now = U.nowMin();
    const next = isToday ? nextTask() : null;
    let nowPlaced = !isToday;
    const nowLine = () => `<div class="now-line"><span class="lbl">${U.time12(`${Math.floor(now / 60)}:${U.pad(now % 60)}`)}</span><span class="rail"><span class="dot"></span></span><span class="ln"></span></div>`;

    const items = list.map(t => {
      let pre = '';
      if (!nowPlaced && U.minutes(t.start) > now) { pre = nowLine(); nowPlaced = true; }
      return pre + this.item(t, next);
    }).join('');
    return `<div class="timeline">${items}${nowPlaced ? '' : nowLine()}</div>`;
  },

  item(t, next) {
    const cat = CATEGORIES[t.category];
    const overdue = isOverdue(t);
    const isNext = next && next.id === t.id;
    const dot = overdue ? 'overdue' : t.status;
    const statusBadge = isNext ? UI.status('next') : overdue ? UI.status('overdue') : UI.status(t.status);
    return `<div class="tl-item">
      <div class="tl-time">${U.time12(t.start)}<small>${U.time12(t.end)}</small></div>
      <div class="tl-rail"><span class="tl-dot ${dot}"></span></div>
      <article class="tl-card is-${t.status} ${isNext ? 'is-next' : ''}">
        <button type="button" class="check ${t.status === 'completed' ? 'done' : t.status}" data-action="toggle-task" data-id="${t.id}"
          aria-label="Toggle complete">${icon(t.status === 'skipped' ? 'x' : t.status === 'rescheduled' ? 'repeat' : 'check', 13)}</button>
        <div class="tl-main">
          <div class="tl-title">${U.esc(t.title)}</div>
          <div class="tl-meta">
            <span class="cat-tag t-${cat.tone}"><i></i>${cat.label}</span>
            <span>${icon('clock', 13)}${U.duration(t.start, t.end)}</span>
            ${t.deadline ? `<span>${UI.badge(`Due ${U.time12(t.deadline)}`, t.status === 'completed' ? 'gray' : 'red', { ic: 'flag' })}</span>` : ''}
            <span>${statusBadge}</span>
          </div>
          ${t.note ? `<div class="tl-note">${U.esc(t.note)}</div>` : ''}
          ${t.status === 'skipped' && t.reason ? `<div class="tl-reason">${icon('info', 13)}Reason: ${U.esc(t.reason)}</div>` : ''}
          ${t.status === 'rescheduled' ? `<div class="tl-reason">${icon('repeat', 13)}Moved to ${U.esc(t.movedTo)} · ${U.esc(t.reason)}</div>` : ''}
        </div>
        <div class="tl-actions">
          ${t.status === 'pending' ? UI.iconBtn('skip', { action: 'skip-task', attrs: `data-id="${t.id}"`, label: 'Skip', cls: 'sm', size: 15 }) : ''}
          ${UI.iconBtn('more', { action: 'toast', attrs: 'data-msg="Task editing arrives in the next build"', label: 'More options', cls: 'sm', size: 15 })}
        </div>
      </article>
    </div>`;
  },

  daySummary(st) {
    const hours = tasksOn(State.ui.scheduleDate).reduce((a, t) => a + (U.minutes(t.end) - U.minutes(t.start)), 0) / 60;
    const row = (label, n, tone) => `<div><span class="t-${tone}"><i></i>${label}</span><strong class="num">${n}</strong></div>`;
    return UI.card({
      title: 'Day summary', ic: 'check-circle',
      body: `<div class="day-summary">
        ${UI.ring(st.pct, { size: 96, stroke: 8 })}
        <div class="day-summary-list">
          ${row('Completed', st.completed, 'green')}
          ${row('Pending', st.pending, 'gray')}
          ${row('Skipped', st.skipped, 'red')}
          ${st.rescheduled ? row('Rescheduled', st.rescheduled, 'amber') : ''}
        </div>
      </div>
      <div class="divider"></div>
      <div class="row-between" style="font-size:13px"><span class="muted">Planned time</span><strong class="num">${hours.toFixed(1)} hours</strong></div>`,
    });
  },

  deadlines() {
    const fromTasks = State.tasks.filter(t => t.deadline && t.status === 'pending' && U.daysUntil(t.date) >= 0 && U.daysUntil(t.date) <= 7)
      .map(t => ({ title: t.title, date: t.date, time: t.deadline, tone: 'amber' }));
    const fromRem = State.reminders.filter(r => r.type === 'deadline' && !r.done && U.daysUntil(r.date) >= 0 && U.daysUntil(r.date) <= 14)
      .map(r => ({ title: r.title, date: r.date, time: r.time, tone: PRIORITY[r.priority].tone }));
    const list = [...fromTasks, ...fromRem].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
    return UI.card({
      title: 'Upcoming deadlines', ic: 'flag',
      action: UI.link('Reminders', '#/reminders'),
      body: list.length ? `<div class="list">${list.map(d => `
        <div class="list-row">
          <span class="icon-tile sm t-${d.tone}">${icon('flag', 14)}</span>
          <div class="list-main"><div class="list-title">${U.esc(d.title)}</div><div class="list-meta">${U.relDay(d.date)} · ${U.time12(d.time)}</div></div>
        </div>`).join('')}</div>` : '<p class="subtle">No deadlines coming up.</p>',
    });
  },

  categoryBalance(list) {
    const mins = {};
    list.forEach(t => { mins[t.category] = (mins[t.category] || 0) + U.minutes(t.end) - U.minutes(t.start); });
    const total = Object.values(mins).reduce((a, b) => a + b, 0);
    if (!total) return '';
    const rows = Object.entries(mins).sort((a, b) => b[1] - a[1]).map(([k, m]) => `
      <div class="cat-row">
        <div class="cat-row-top">${UI.catTag(k)}<span class="subtle num">${U.humanMins(m)}</span></div>
        ${UI.progress(U.pct(m, total), { tone: CATEGORIES[k].tone, size: 'sm' })}
      </div>`).join('');
    return UI.card({ title: 'Time by category', ic: 'activity', body: `<div class="cat-bars">${rows}</div>` });
  },

  week(date) {
    const ws = U.startOfWeek(date);
    const tIso = U.todayIso();
    const cols = Array.from({ length: 7 }, (_, i) => {
      const d = U.addDays(ws, i);
      const dIso = U.iso(d);
      const all = tasksOn(dIso);
      const list = this.filter(all);
      const st = statsFor(all);
      return `<div class="week-col ${dIso === tIso ? 'today' : ''}">
        <button type="button" class="week-head" data-action="sch-open-day" data-date="${dIso}" title="Open day view">
          <div><div class="week-day">${U.DAY[d.getDay()]}</div><div class="week-date num">${d.getDate()}</div></div>
          <span class="week-pct num">${all.length ? (dIso > tIso ? `${all.length} tasks` : `${st.pct}%`) : ''}</span>
        </button>
        ${list.map(t => `
          <button type="button" class="week-task ${t.status} t-${CATEGORIES[t.category].tone}" data-action="sch-open-day" data-date="${dIso}">
            <div class="wt-time"><span>${U.time12(t.start)}</span>${t.status === 'completed' ? icon('check', 12, 'accent') : t.deadline ? icon('flag', 12) : ''}</div>
            <div class="wt-title">${U.esc(t.title)}</div>
          </button>`).join('') || '<div class="subtle" style="font-size:12px;padding:6px 4px">No tasks</div>'}
      </div>`;
    }).join('');
    return `<div class="week-scroll"><div class="week">${cols}</div></div>`;
  },
};

Object.assign(Actions, {
  'sch-shift'(el) {
    const step = State.ui.scheduleView === 'week' ? 7 : 1;
    State.ui.scheduleDate = U.iso(U.addDays(U.parse(State.ui.scheduleDate), step * Number(el.dataset.dir)));
    App.render();
  },
  'sch-today'() { State.ui.scheduleDate = U.todayIso(); App.render(); },
  'sch-open-day'(el) {
    State.ui.scheduleDate = el.dataset.date;
    State.ui.scheduleView = 'day';
    App.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
});
