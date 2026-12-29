/* ==========================================================================
   Screen: Savings Goals
   ========================================================================== */
Pages.savings = {
  title: 'Savings Goals',

  render() {
    const goals = State.goals;
    const f = featuredGoal();
    const totalSaved = goals.reduce((a, g) => a + g.saved, 0);
    const totalTarget = goals.reduce((a, g) => a + g.target, 0);
    const monthKey = U.todayIso().slice(0, 7);
    const thisMonth = State.contributions.filter(c => c.date.startsWith(monthKey)).reduce((a, c) => a + c.amount, 0);
    const monthly = goals.reduce((a, g) => a + g.monthly, 0);

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('wallet', 14)} Money goals`,
        title: 'Savings Goals',
        sub: 'Save with intention. Track every contribution toward the things that matter.',
        actions: UI.btn('New goal', { ic: 'plus', action: 'sv-new-goal' }) + UI.btn('Add contribution', { ic: 'plus', variant: 'primary', action: 'sv-contribute' }),
      })}

      <div class="grid sv-stats">
        ${UI.stat({ label: 'Total saved', value: U.peso(totalSaved), ic: 'wallet', tone: 'green', meta: `${U.pct(totalSaved, totalTarget)}% of ${U.peso(totalTarget)} across all goals` })}
        ${UI.stat({ label: 'Saved this month', value: U.peso(thisMonth), ic: 'trending-up', tone: 'teal', meta: `<span class="up">${icon('trending-up', 13)}${U.pct(thisMonth, monthly)}%</span> of monthly plan` })}
        ${UI.stat({ label: 'Monthly plan', value: U.peso(monthly), ic: 'calendar', tone: 'blue', meta: 'Combined target contributions' })}
        ${UI.stat({ label: 'Active goals', value: goals.length, ic: 'target', tone: 'violet', meta: `${goals.filter(g => g.saved >= g.target).length} completed` })}
      </div>

      <div class="section">${this.featured(f)}</div>

      <div class="grid sv-main">
        <div>
          <div class="section-head"><h2 class="section-title">Other goals</h2><span class="subtle" style="font-size:12.5px">Click a goal to feature it</span></div>
          <div class="goal-grid">${goals.filter(g => g.id !== f.id).map(g => this.goalCard(g)).join('')}</div>
        </div>
        <div>
          <div class="section-head"><h2 class="section-title">Contribution history</h2>${UI.btn('Add', { ic: 'plus', size: 'sm', variant: 'ghost', action: 'sv-contribute' })}</div>
          ${UI.card({ body: this.history() })}
        </div>
      </div>`;
  },

  featured(g) {
    const pct = U.pct(g.saved, g.target);
    const remaining = Math.max(0, g.target - g.saved);
    const months = Math.ceil(remaining / g.monthly);
    const eta = new Date(U.today().getFullYear(), U.today().getMonth() + months, 1);
    return `<section class="card featured">
      <div>
        <div class="row-between">
          <div class="feat-head">
            <span class="icon-tile lg t-${g.tone}">${icon(g.icon, 24)}</span>
            <div><div class="feat-name">${U.esc(g.name)}</div><div class="subtle" style="font-size:13px">${U.esc(g.note)}</div></div>
          </div>
          ${UI.badge('Featured goal', 'green', { ic: 'star' })}
        </div>
        <div class="feat-amount-row">
          <span class="feat-amount">${U.peso(g.saved)}</span>
          <span class="feat-of">saved of ${U.peso(g.target)}</span>
        </div>
        <div class="feat-progress">
          ${UI.progress(pct, { tone: g.tone, size: 'lg' })}
          <div class="feat-progress-meta"><span><strong>${pct}%</strong> complete</span><span>${U.peso(remaining)} to go</span></div>
        </div>
        <div class="tiles">
          <div class="tile"><div class="tile-lbl">Target amount</div><div class="tile-val">${U.peso(g.target)}</div></div>
          <div class="tile"><div class="tile-lbl">Current savings</div><div class="tile-val accent">${U.peso(g.saved)}</div></div>
          <div class="tile"><div class="tile-lbl">Remaining</div><div class="tile-val">${U.peso(remaining)}</div></div>
        </div>
      </div>
      <div class="feat-side">
        ${UI.ring(pct, { size: 150, stroke: 12, tone: g.tone, sub: 'saved' })}
        <p class="feat-proj">Saving <strong>${U.peso(g.monthly)}/month</strong>, you’ll reach this goal by <strong>${U.MONTHS[eta.getMonth()]} ${eta.getFullYear()}</strong>.</p>
        <div class="feat-actions">
          ${UI.btn('Add contribution', { ic: 'plus', variant: 'primary', action: 'sv-contribute', attrs: `data-goal="${g.id}"` })}
          ${UI.iconBtn('edit', { action: 'toast', attrs: 'data-msg="Goal editing arrives in the next build"', label: 'Edit goal', cls: 'bordered' })}
        </div>
      </div>
    </section>`;
  },

  goalCard(g) {
    const pct = U.pct(g.saved, g.target);
    return `<section class="card goal-card" role="button" tabindex="0" data-action="sv-feature" data-id="${g.id}" style="cursor:pointer">
      <div class="goal-card-head">
        <span class="icon-tile t-${g.tone}">${icon(g.icon, 18)}</span>
        <div style="flex:1;min-width:0"><div class="goal-card-name">${U.esc(g.name)}</div><div class="goal-card-note">${U.esc(g.note)}</div></div>
        <span class="num" style="font-weight:650">${pct}%</span>
      </div>
      <div class="goal-card-amt"><strong>${U.peso(g.saved)}</strong><span>of ${U.peso(g.target)}</span></div>
      ${UI.progress(pct, { tone: g.tone })}
      <div class="goal-card-foot"><span>${icon('calendar', 12).replace('class="icon', 'style="display:inline;vertical-align:-2px;margin-right:4px" class="icon')}Target ${g.targetDate}</span><span>${U.peso(g.monthly)}/mo</span></div>
    </section>`;
  },

  history() {
    const list = [...State.contributions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    return `<div class="list">${list.map(c => {
      const g = goalById(c.goal) || { name: 'Goal', icon: 'wallet', tone: 'gray' };
      return `<div class="list-row">
        <span class="icon-tile sm t-${g.tone}">${icon(g.icon, 15)}</span>
        <div class="list-main"><div class="list-title">${U.esc(g.name)}</div><div class="list-meta">${U.esc(c.note)}<span class="kbd-dot"></span>${U.fmtShort(U.parse(c.date))}</div></div>
        <span class="amount-pos">+${U.peso(c.amount)}</span>
      </div>`;
    }).join('')}</div>`;
  },
};

Object.assign(Actions, {
  'sv-feature'(el) {
    State.featuredGoal = el.dataset.id;
    App.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  'sv-contribute'(el) {
    const pre = el.dataset.goal || State.featuredGoal;
    UI.modal({
      title: 'Add contribution', sub: 'Log money you’ve set aside for a goal.', ic: 'wallet', submit: 'Add contribution',
      body: `<div class="form-grid">
        <div class="field span-2"><label for="c-goal">Goal</label>
          <select class="select" id="c-goal" name="goal">${State.goals.map(g => `<option value="${g.id}" ${g.id === pre ? 'selected' : ''}>${U.esc(g.name)} — ${U.peso(g.saved)} / ${U.peso(g.target)}</option>`).join('')}</select></div>
        <div class="field"><label for="c-amt">Amount</label>
          <div class="input-prefix"><span>₱</span><input class="input" id="c-amt" name="amount" type="number" min="1" step="50" placeholder="2,500" autofocus></div></div>
        <div class="field"><label for="c-date">Date</label><input class="input" id="c-date" type="date" name="date" value="${U.todayIso()}"></div>
        <div class="field span-2"><span class="field-label">Quick amounts</span>
          <div class="opt-group">${[500, 1000, 2500, 5000].map(v => `<button type="button" class="btn btn-secondary btn-sm" onclick="this.form.amount.value=${v}">${U.peso(v)}</button>`).join('')}</div></div>
        <div class="field span-2"><label for="c-note">Note</label><input class="input" id="c-note" name="note" placeholder="e.g. Salary allocation"></div>
      </div>`,
      onSubmit(data, form) {
        const amt = Number(data.amount);
        if (!amt || amt <= 0) return UI.invalid(form, 'amount');
        const g = goalById(data.goal);
        g.saved += amt;
        State.contributions.push({ id: U.uid('c'), date: data.date || U.todayIso(), goal: g.id, amount: amt, note: data.note.trim() || 'Manual contribution' });
        UI.toast(`${U.peso(amt)} added to ${U.esc(g.name)}`);
        App.render();
      },
    });
  },

  'sv-new-goal'() {
    const icons = [['bike', 'Vehicle'], ['laptop', 'Tech'], ['plane', 'Travel'], ['shield', 'Safety net'], ['phone', 'Gadget'], ['heart', 'Personal']];
    UI.modal({
      title: 'New savings goal', sub: 'What are you saving for?', ic: 'target', submit: 'Create goal',
      body: `<div class="form-grid">
        <div class="field span-2"><label for="g-name">Goal name</label><input class="input" id="g-name" name="name" placeholder="e.g. New camera" autofocus></div>
        <div class="field"><label for="g-target">Target amount</label><div class="input-prefix"><span>₱</span><input class="input" id="g-target" name="target" type="number" min="1" placeholder="40,000"></div></div>
        <div class="field"><label for="g-monthly">Monthly contribution</label><div class="input-prefix"><span>₱</span><input class="input" id="g-monthly" name="monthly" type="number" min="1" placeholder="3,000"></div></div>
        <div class="field span-2"><span class="field-label">Icon</span>
          <div class="opt-group">${icons.map(([ic, l], i) => UI.opt('icon', ic, i === 0, { label: `${icon(ic, 14)}${l}` })).join('')}</div></div>
        <div class="field span-2"><label for="g-note">Description</label><input class="input" id="g-note" name="note" placeholder="Optional details"></div>
      </div>`,
      onSubmit(data, form) {
        if (!data.name.trim()) return UI.invalid(form, 'name');
        const target = Number(data.target);
        if (!target) return UI.invalid(form, 'target');
        const monthly = Number(data.monthly) || Math.ceil(target / 12);
        const months = Math.ceil(target / monthly);
        const eta = new Date(U.today().getFullYear(), U.today().getMonth() + months, 1);
        const tones = ['green', 'blue', 'teal', 'violet', 'amber'];
        State.goals.push({ id: U.uid('g'), name: data.name.trim(), note: data.note.trim() || 'New goal', icon: data.icon, target, saved: 0, monthly, targetDate: `${U.MON[eta.getMonth()]} ${eta.getFullYear()}`, tone: tones[State.goals.length % tones.length] });
        UI.toast(`Goal “${U.esc(data.name.trim())}” created`, 'target');
        App.render();
      },
    });
  },
});
