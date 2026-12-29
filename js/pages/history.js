/* ==========================================================================
   Screen: History — completed, skipped, rescheduled & accomplishments
   ========================================================================== */
Pages.history = {
  title: 'History',

  render() {
    const ui = State.ui;
    const rangeDays = Number(ui.historyRange) || 7;
    const today = U.today();
    const minIso = U.iso(U.addDays(today, -(rangeDays - 1)));
    const maxIso = U.todayIso();

    const scoped = State.tasks
      .filter(t => t.date >= minIso && t.date <= maxIso && t.status !== 'pending')
      .sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));

    const st = statsFor(scoped);
    const filtered = ui.historyTab === 'all' ? scoped : scoped.filter(t => t.status === ui.historyTab);

    // Group filtered items by date descending
    const byDay = [];
    const map = new Map();
    filtered.forEach(t => {
      if (!map.has(t.date)) {
        const entry = { date: t.date, items: [] };
        map.set(t.date, entry);
        byDay.push(entry);
      }
      map.get(t.date).items.push(t);
    });

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('history', 14)} Reflection & log`,
        title: 'History',
        sub: 'Review completed tasks, understand why activities were missed, and celebrate recent wins.',
        actions: UI.btn('Export log', { ic: 'download', action: 'toast', attrs: 'data-msg="History export arrives in a future build" data-icon="download"' }),
      })}

      <div class="grid hs-stats">
        ${UI.stat({ label: 'Completion rate', value: `${st.pct}%`, ic: 'trending-up', tone: 'green', meta: `${st.completed} of ${st.total} logged activities` })}
        ${UI.stat({ label: 'Completed', value: st.completed, ic: 'check-circle', tone: 'green', meta: `Last ${rangeDays} days` })}
        ${UI.stat({ label: 'Skipped', value: st.skipped, ic: 'skip', tone: 'red', meta: 'With logged reasons' })}
        ${UI.stat({ label: 'Rescheduled', value: st.rescheduled, ic: 'repeat', tone: 'amber', meta: 'Moved to another slot' })}
      </div>

      <div class="toolbar" style="margin-top:24px">
        ${UI.seg('historyTab', [
          { value: 'all', label: 'All', count: st.total },
          { value: 'completed', label: 'Completed', ic: 'check', count: st.completed },
          { value: 'skipped', label: 'Skipped', ic: 'skip', count: st.skipped },
          { value: 'rescheduled', label: 'Rescheduled', ic: 'repeat', count: st.rescheduled },
        ], ui.historyTab)}
        ${UI.chips('historyRange', [
          { value: '7', label: 'Last 7 days' },
          { value: '14', label: 'Last 14 days' },
          { value: '30', label: 'Last 30 days' },
        ], String(ui.historyRange))}
      </div>

      <div class="split-layout">
        <div>
          ${byDay.length ? byDay.map(g => this.dayGroup(g)).join('')
            : `<div class="card">${UI.empty('history', 'No activity found', 'Try widening the date range or switching filters.')}</div>`}
        </div>
        <div class="stack">
          ${this.accomplishmentsCard()}
          ${this.reasonsCard(scoped)}
        </div>
      </div>`;
  },

  dayGroup(g) {
    const d = U.parse(g.date);
    const label = g.date === U.todayIso()
      ? `Today · ${U.fmtDay(d)}`
      : U.daysUntil(g.date) === -1
        ? `Yesterday · ${U.fmtDay(d)}`
        : U.fmtDay(d);
    const doneCount = g.items.filter(t => t.status === 'completed').length;
    return `<section class="hs-day">
      <div class="hs-day-title">
        <span>${label}</span>
        <span>${doneCount}/${g.items.length} completed</span>
      </div>
      ${g.items.map(t => this.row(t)).join('')}
    </section>`;
  },

  row(t) {
    const cat = CATEGORIES[t.category];
    const iconMeta = {
      completed: ['check', 'green'],
      skipped: ['skip', 'red'],
      rescheduled: ['repeat', 'amber'],
    }[t.status] || ['clock', 'gray'];

    return `<article class="hs-item">
      <span class="hs-icon t-${iconMeta[1]}">${icon(iconMeta[0], 15)}</span>
      <div class="hs-main">
        <div class="hs-top">
          <div class="hs-title">${U.esc(t.title)}</div>
          ${UI.status(t.status)}
        </div>
        <div class="hs-meta">
          <span>${icon('clock', 12)}${U.time12(t.start)} – ${U.time12(t.end)}</span>
          <span class="cat-tag t-${cat.tone}"><i></i>${cat.label}</span>
          ${t.movedTo ? `<span>${icon('arrow-right', 12)}Moved to ${U.esc(t.movedTo)}</span>` : ''}
        </div>
        ${t.reason ? `<div class="hs-reason">${icon('info', 14)}<span><strong>Reason:</strong> ${U.esc(t.reason)}</span></div>` : ''}
        ${!t.reason && t.note && t.status === 'completed' ? `<div class="hs-reason">${icon('check-circle', 14)}<span>${U.esc(t.note)}</span></div>` : ''}
      </div>
    </article>`;
  },

  accomplishmentsCard() {
    return UI.card({
      title: 'Previous accomplishments', ic: 'trophy', sub: 'Milestones & streaks you’ve earned',
      body: `<div class="list">${State.accomplishments.map(a => `
        <div class="list-row">
          <span class="icon-tile sm t-${a.tone}">${icon(a.icon, 15)}</span>
          <div class="list-main">
            <div class="list-title">${U.esc(a.title)}</div>
            <div class="list-meta">${U.relDay(a.date)}<span class="kbd-dot"></span>${U.fmtShort(U.parse(a.date))}</div>
          </div>
        </div>`).join('')}</div>`,
    });
  },

  reasonsCard(scoped) {
    const missed = scoped.filter(t => (t.status === 'skipped' || t.status === 'rescheduled') && t.reason);
    const counts = {};
    missed.forEach(t => {
      const key = t.reason.split(' — ')[0];
      counts[key] = (counts[key] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = missed.length;

    return UI.card({
      title: 'Reasons for missed activities', ic: 'alert', sub: `${total} missed or rescheduled in this period`,
      body: sorted.length
        ? sorted.map(([reason, n]) => `
            <div class="reason">
              <div class="reason-top"><span>${U.esc(reason)}</span><span>${n}× · ${U.pct(n, total)}%</span></div>
              ${UI.progress(U.pct(n, total), { tone: 'amber', size: 'sm' })}
            </div>`).join('')
        : '<p class="subtle">No missed activities recorded in this range.</p>',
    });
  },
};
