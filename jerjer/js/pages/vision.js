/* ==========================================================================
   Screen: My 2027 — mission, vision, long-term goals & milestones
   ========================================================================== */
Pages['my-2027'] = {
  title: 'My 2027',

  render() {
    const v = State.vision;
    const cat = State.ui.visionCat;
    const goals = v.goals.filter(g => cat === 'all' || g.cat === cat);
    const overall = Math.round(v.goals.reduce((a, g) => a + g.progress, 0) / v.goals.length);
    const end = new Date(2027, 11, 31);
    const daysLeft = U.diffDays(U.today(), end);
    const start2027 = U.diffDays(U.today(), new Date(2027, 0, 1));
    const msDone = v.goals.reduce((a, g) => a + g.milestones.filter(m => m[1]).length, 0);
    const msTotal = v.goals.reduce((a, g) => a + g.milestones.length, 0);

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('target', 14)} Long-term vision`,
        title: 'My 2027',
        sub: 'The person you’re becoming, the goals that get you there, and the milestones along the way.',
        actions: UI.btn('Edit vision', { ic: 'edit', action: 'toast', attrs: 'data-msg="Vision editing arrives in the next build" data-icon="edit"' })
          + UI.btn('Add goal', { ic: 'plus', variant: 'primary', action: 'vs-add-goal' }),
      })}

      <section class="card vs-hero">
        <div>
          <div class="vs-kicker">${icon('sparkles', 14)}Personal mission</div>
          <p class="mission">${U.esc(v.mission)}</p>
          <div class="vs-hero-foot">
            ${UI.badge(`${v.goals.length} major goals`, 'gray', { ic: 'target' })}
            ${UI.badge(`${msDone} of ${msTotal} milestones reached`, 'green', { ic: 'check' })}
            ${start2027 > 0 ? UI.badge(`2027 begins in ${start2027} day${start2027 === 1 ? '' : 's'}`, 'amber', { ic: 'calendar' }) : ''}
          </div>
        </div>
        <div class="vs-count">
          <div>
            <div class="vs-days">${daysLeft}</div>
            <div class="vs-days-lbl">days until December 31, 2027</div>
          </div>
          <div>
            <div class="row-between" style="font-size:12.5px;margin-bottom:8px"><span class="muted">Overall progress</span><strong class="num">${overall}%</strong></div>
            ${UI.progress(overall, { size: 'lg' })}
          </div>
        </div>
      </section>

      <div class="grid vs-row">
        ${UI.card({
          title: 'Vision for December 31, 2027', ic: 'mountain', sub: 'Written in the present tense — as if it’s already true',
          body: `<p class="vision-date">“It’s the last day of 2027. Looking back on the year…”</p>
            <ul class="vision-list">${v.statements.map(s => `<li>${icon('check-circle', 17)}<span>${U.esc(s)}</span></li>`).join('')}</ul>`,
        })}
        ${UI.card({
          title: 'Goal categories', ic: 'dashboard', sub: 'Average progress per life area',
          body: `<div class="cat-bars">${Object.entries(GOAL_CATS).map(([k, c]) => {
            const gs = v.goals.filter(g => g.cat === k);
            const p = gs.length ? Math.round(gs.reduce((a, g) => a + g.progress, 0) / gs.length) : 0;
            return `<div class="cat-row" style="margin-top:14px">
              <div class="cat-row-top"><span style="display:flex;align-items:center;gap:10px"><span class="icon-tile sm t-${c.tone}">${icon(c.icon, 15)}</span><span><strong style="font-weight:550">${c.label}</strong><span class="subtle"> · ${gs.length} goal${gs.length === 1 ? '' : 's'}</span></span></span><span class="num" style="font-weight:600">${p}%</span></div>
              ${UI.progress(p, { tone: c.tone, size: 'sm' })}
            </div>`;
          }).join('')}</div>`,
        })}
      </div>

      <div class="section">
        <div class="section-head" style="flex-wrap:wrap">
          <h2 class="section-title">Major goals</h2>
          ${UI.seg('visionCat', [{ value: 'all', label: 'All', count: v.goals.length }].concat(
            Object.entries(GOAL_CATS).map(([k, c]) => ({ value: k, label: c.label, count: v.goals.filter(g => g.cat === k).length }))), cat)}
        </div>
        <div class="goals-grid">${goals.map(g => this.goalCard(g)).join('')}</div>
      </div>

      <div class="section">
        <div class="section-head"><h2 class="section-title">2027 milestones roadmap</h2><span class="subtle" style="font-size:12.5px">Quarter by quarter</span></div>
        ${UI.card({
          body: `<div class="roadmap">${v.roadmap.map(q => `
            <div class="rm-col ${q.active ? 'active' : ''}">
              <div class="rm-q">${q.q}</div>
              <div class="rm-range">${q.range}${q.active ? ' · Up next' : ''}</div>
              <div class="rm-items">${q.items.map(it => `<div class="rm-item ${q.active ? 'active' : ''}">${icon(q.active ? 'flag' : 'circle', 14)}<span>${U.esc(it)}</span></div>`).join('')}</div>
            </div>`).join('')}</div>`,
        })}
      </div>`;
  },

  goalCard(g) {
    const c = GOAL_CATS[g.cat];
    const done = g.milestones.filter(m => m[1]).length;
    return `<section class="card lg-card">
      <div class="lg-head">
        <span class="icon-tile t-${c.tone}">${icon(g.icon, 18)}</span>
        ${UI.badge(c.label, c.tone)}
      </div>
      <div>
        <div class="lg-title">${U.esc(g.title)}</div>
        <div class="lg-due">${icon('calendar', 12)}Target: ${g.due} · ${done}/${g.milestones.length} milestones</div>
      </div>
      <div class="lg-prog">${UI.progress(g.progress, { tone: c.tone })}<span>${g.progress}%</span></div>
      <div class="ms-list">${g.milestones.map((m, i) => `
        <button type="button" class="ms-item ${m[1] ? 'done' : ''}" data-action="vs-ms" data-goal="${g.id}" data-i="${i}">
          <span class="check ${m[1] ? 'done' : ''}">${icon('check', 11)}</span><span>${U.esc(m[0])}</span>
        </button>`).join('')}</div>
    </section>`;
  },
};

Object.assign(Actions, {
  'vs-ms'(el) {
    const g = State.vision.goals.find(x => x.id === el.dataset.goal);
    const m = g.milestones[Number(el.dataset.i)];
    m[1] = !m[1];
    const done = g.milestones.filter(x => x[1]).length;
    g.progress = Math.round((done / g.milestones.length) * 100);
    if (m[1]) UI.toast(`Milestone reached: ${U.esc(m[0])}`, 'flag');
    App.render();
  },
  'vs-add-goal'() {
    UI.modal({
      title: 'New 2027 goal', sub: 'Make it specific and measurable.', ic: 'target', submit: 'Add goal',
      body: `<div class="form-grid">
        <div class="field span-2"><label for="v-title">Goal</label><input class="input" id="v-title" name="title" placeholder="e.g. Deadlift 1.5× bodyweight" autofocus></div>
        <div class="field"><label for="v-cat">Category</label><select class="select" id="v-cat" name="cat">${Object.entries(GOAL_CATS).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('')}</select></div>
        <div class="field"><label for="v-due">Target month</label><input class="input" id="v-due" type="month" name="due" value="2027-12"></div>
        <div class="field span-2"><label for="v-ms">Milestones <span class="subtle">(one per line)</span></label><textarea class="textarea" id="v-ms" name="milestones" placeholder="First milestone&#10;Second milestone&#10;Final milestone"></textarea></div>
      </div>`,
      onSubmit(data, form) {
        if (!data.title.trim()) return UI.invalid(form, 'title');
        const [y, m] = (data.due || '2027-12').split('-').map(Number);
        const ms = data.milestones.split('\n').map(s => s.trim()).filter(Boolean).map(s => [s, false]);
        State.vision.goals.push({ id: U.uid('v'), title: data.title.trim(), cat: data.cat, icon: GOAL_CATS[data.cat].icon, progress: 0, due: `${U.MON[m - 1]} ${y}`, milestones: ms.length ? ms : [['Define first milestone', false]] });
        State.ui.visionCat = 'all';
        UI.toast('Goal added to your 2027 vision', 'target');
        App.render();
      },
    });
  },
});
