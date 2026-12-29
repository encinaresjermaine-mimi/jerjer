/* ==========================================================================
   Screen: Overview dashboard
   ========================================================================== */
Pages.overview = {
  title: 'Overview',

  render() {
    const tIso = U.todayIso();
    const s = todayStats();
    const tasks = tasksOn(tIso);
    const next = nextTask();
    const yesterday = dayStats(U.iso(U.addDays(U.today(), -1)));
    const deadlines = State.reminders.filter(r => !r.done && r.type === 'deadline' && U.daysUntil(r.date) >= 0 && U.daysUntil(r.date) <= 7);
    const diff = s.completed - yesterday.completed;

    const sub = s.total === 0
      ? 'Your day is wide open. Add a task to get started.'
      : s.pending
        ? `You’ve completed ${s.completed} of ${s.total} tasks today — ${s.pending} to go. Keep the momentum.`
        : 'Everything on today’s list is done. Excellent work.';

    return `
      ${UI.pageHeader({
        eyebrow: `${icon(new Date().getHours() >= 18 || new Date().getHours() < 5 ? 'moon' : 'sun', 14)} ${U.fmtLong(new Date())}`,
        title: `${U.greeting()}, ${U.esc(State.user.name)}`,
        sub,
        actions: UI.btn('Add reminder', { ic: 'bell', action: 'add-reminder' }) + UI.btn('Add task', { ic: 'plus', variant: 'primary', action: 'add-task' }),
      })}

      <div class="grid ov-stats">
        ${this.completionCard(s)}
        ${UI.stat({ label: 'Completed', value: s.completed, ic: 'check-circle', tone: 'green',
          meta: `<span class="up">${icon('trending-up', 13)}${diff >= 0 ? '+' : ''}${diff}</span> vs yesterday` })}
        ${UI.stat({ label: 'Pending', value: s.pending, ic: 'clock', tone: 'amber',
          meta: next ? `Next: ${U.esc(next.title)} · ${U.time12(next.start)}` : 'Nothing else scheduled today' })}
        ${UI.stat({ label: 'Upcoming deadlines', value: deadlines.length, ic: 'flag', tone: 'red',
          meta: deadlines[0] ? `${U.esc(deadlines[0].title)} · ${U.relDay(deadlines[0].date)}` : 'Clear for the next 7 days' })}
      </div>

      <div class="grid ov-main">
        ${UI.card({
          title: 'Today’s schedule', ic: 'calendar',
          sub: `${s.total} activities · ${s.pct}% complete`,
          action: UI.link('Open planner', '#/schedule'),
          body: tasks.length
            ? `<div class="sched-list">${tasks.map(t => this.schedRow(t, next)).join('')}</div>`
            : UI.empty('calendar', 'Nothing planned', 'Add a task to start shaping your day.'),
        })}
        ${this.remindersCard()}
      </div>

      <div class="grid ov-bottom">
        ${this.savingsCard()}
        ${this.progressCard()}
        ${this.motivationCard()}
      </div>`;
  },

  completionCard(s) {
    const seg = (n, tone) => n ? `<span class="t-${tone}" style="flex:${n}"></span>` : '';
    return `<section class="card">
      <div class="completion">
        ${UI.ring(s.pct, { size: 108, stroke: 9, sub: 'done' })}
        <div class="completion-body">
          <div class="completion-title">Today’s completion</div>
          <div class="completion-text">${s.completed} of ${s.total} tasks finished</div>
          <div class="split-bar">${seg(s.completed, 'green')}${seg(s.skipped, 'red')}${seg(s.pending, 'gray')}</div>
          <div class="legend">
            <span class="t-green"><i></i>${s.completed} done</span>
            <span class="t-gray"><i></i>${s.pending} pending</span>
            <span class="t-red"><i></i>${s.skipped} skipped</span>
          </div>
        </div>
      </div>
    </section>`;
  },

  schedRow(t, next) {
    const isNext = next && next.id === t.id;
    const cat = CATEGORIES[t.category];
    let right = '';
    if (isNext) right = UI.status('next');
    else if (isOverdue(t)) right = UI.status('overdue');
    else if (t.status === 'skipped') right = UI.status('skipped');
    else if (t.deadline && t.status === 'pending') right = UI.badge(`Due ${U.time12(t.deadline)}`, 'red', { ic: 'flag' });
    return `<div class="sched-item is-${t.status} ${isNext ? 'next' : ''}">
      <span class="sched-time">${U.time12(t.start)}</span>
      <button type="button" class="check ${t.status === 'completed' ? 'done' : t.status}" data-action="toggle-task" data-id="${t.id}"
        aria-label="${t.status === 'completed' ? 'Mark as pending' : 'Mark as complete'}">${icon(t.status === 'skipped' ? 'x' : 'check', 13)}</button>
      <div class="sched-body" style="min-width:0">
        <div class="sched-title">${U.esc(t.title)}</div>
        <div class="sched-meta"><span class="cat-tag t-${cat.tone}"><i></i>${cat.label}</span><span class="kbd-dot"></span>${U.duration(t.start, t.end)}</div>
      </div>
      <div>${right}</div>
    </div>`;
  },

  remindersCard() {
    const list = upcomingReminders(14).slice(0, 5);
    const alarm = State.alarms.filter(a => a.enabled && a.challenge !== 'none').map(a => ({ a, n: nextRing(a) })).filter(x => x.n).sort((x, y) => x.n.mins - y.n.mins)[0];
    const rows = list.map(r => `
      <div class="list-row">
        <span class="icon-tile sm t-${PRIORITY[r.priority].tone}">${icon(REMINDER_TYPES[r.type].icon, 15)}</span>
        <div class="list-main">
          <div class="list-title">${U.esc(r.title)}</div>
          <div class="list-meta">${U.relDay(r.date)}<span class="kbd-dot"></span>${U.time12(r.time)}</div>
        </div>
        ${UI.prio(r.priority)}
      </div>`).join('');
    let alarmHtml = '';
    if (alarm) {
      const tp = U.timeParts(alarm.a.time);
      const ch = CHALLENGES[alarm.a.challenge];
      alarmHtml = `<a class="alarm-mini" href="#/alarm">
        <span class="icon-tile t-green">${icon('alarm', 18)}</span>
        <div style="flex:1;min-width:0">
          <div class="subtle" style="font-size:12px">Next alarm · in ${U.humanMins(alarm.n.mins)}</div>
          <div class="alarm-mini-time">${tp.hm}<small>${tp.ap}</small></div>
        </div>
        ${UI.badge(`${ch.name} ×${alarm.a.reps}`, 'gray', { ic: ch.icon })}
      </a>`;
    }
    return UI.card({
      title: 'Upcoming reminders', ic: 'bell', sub: 'Next two weeks',
      action: UI.link('View all', '#/reminders'),
      body: (rows ? `<div class="list">${rows}</div>` : UI.empty('bell', 'All clear', 'No reminders in the next two weeks.')) + alarmHtml,
    });
  },

  savingsCard() {
    const f = featuredGoal();
    const others = State.goals.filter(g => g.id !== f.id).slice(0, 2);
    const mini = (g, big) => `
      <div class="goal-mini">
        <div class="goal-mini-head">
          <span class="icon-tile ${big ? '' : 'sm'} t-${g.tone}">${icon(g.icon, big ? 18 : 15)}</span>
          <div style="flex:1;min-width:0">
            <div class="list-title">${U.esc(g.name)}</div>
            <div class="goal-mini-amount"><strong>${U.peso(g.saved)}</strong> of ${U.peso(g.target)}</div>
          </div>
          <span class="num" style="font-weight:600;font-size:13px">${U.pct(g.saved, g.target)}%</span>
        </div>
        ${UI.progress(U.pct(g.saved, g.target), { tone: g.tone, size: big ? '' : 'sm' })}
        ${big ? `<div class="goal-mini-foot"><span>${U.peso(g.target - g.saved)} remaining</span><span>Target ${g.targetDate}</span></div>` : ''}
      </div>`;
    return UI.card({
      title: 'Active savings goals', ic: 'wallet',
      action: UI.link('View all', '#/savings'),
      body: mini(f, true) + others.map(g => mini(g, false)).join(''),
    });
  },

  progressCard() {
    const start = U.startOfWeek(U.today());
    const tIso = U.todayIso();
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = U.addDays(start, i);
      const dIso = U.iso(d);
      const st = dayStats(dIso);
      return { d, dIso, st, today: dIso === tIso, future: dIso > tIso };
    });
    const past = days.filter(x => !x.future);
    const avg = Math.round(past.reduce((a, x) => a + x.st.pct, 0) / (past.length || 1));
    const best = past.reduce((b, x) => (x.st.pct > b.st.pct ? x : b), past[0]);
    const bars = days.map(x => `
      <div class="bar ${x.today ? 'today' : ''} ${x.future ? 'future' : ''}" title="${U.fmtDay(x.d)} · ${x.future ? 'upcoming' : x.st.pct + '%'}">
        <div class="bar-track">${x.future ? '' : `<div class="bar-fill" style="height:${Math.max(4, x.st.pct)}%"></div>`}</div>
        <span class="bar-label">${U.DAY[x.d.getDay()].slice(0, 2)}</span>
      </div>`).join('');
    return UI.card({
      title: 'Progress overview', ic: 'trending-up', sub: 'Daily completion this week',
      action: UI.link('History', '#/history'),
      body: `<div class="bars">${bars}</div>
        <div class="mini-stats">
          <div><div class="mini-stat-val">${avg}%</div><div class="mini-stat-lbl">Weekly avg.</div></div>
          <div><div class="mini-stat-val">${State.streak} days</div><div class="mini-stat-lbl">Workout streak</div></div>
          <div><div class="mini-stat-val">${best ? U.DAY[best.d.getDay()] : '—'}</div><div class="mini-stat-lbl">Best day</div></div>
        </div>`,
    });
  },

  motivationCard() {
    const dayOfYear = Math.floor((U.today() - new Date(U.today().getFullYear(), 0, 0)) / 86400000);
    const [q, by] = QUOTES[dayOfYear % QUOTES.length];
    const daysLeft = U.diffDays(U.today(), new Date(2027, 11, 31));
    return `<section class="card quote-card">
      <div class="row-between"><span class="card-title">${icon('sparkles', 16)}Daily motivation</span></div>
      <p class="quote">“${q}”</p>
      <p class="quote-by">— ${by}</p>
      <div class="quote-foot">
        <a class="focus-link" href="#/my-2027">
          <span class="icon-tile sm t-green">${icon('target', 15)}</span>
          <div style="flex:1;min-width:0">
            <div class="list-title">My 2027 vision</div>
            <div class="list-meta">${daysLeft} days until December 31, 2027</div>
          </div>
          ${icon('chevron-right', 16, 'subtle')}
        </a>
      </div>
    </section>`;
  },
};
