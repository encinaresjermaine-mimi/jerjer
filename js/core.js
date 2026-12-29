/* ==========================================================================
   JerJer — App core: router, sidebar, global actions & shared modals
   ========================================================================== */
const Pages = {};
const Actions = {};

const NAV = [
  { id: 'overview',  label: 'Overview',        ic: 'dashboard' },
  { id: 'schedule',  label: 'My Schedule',     ic: 'calendar' },
  { id: 'reminders', label: 'Reminders',       ic: 'bell' },
  { id: 'savings',   label: 'Savings Goals',   ic: 'wallet' },
  { id: 'alarm',     label: 'Challenge Alarm', ic: 'alarm' },
  { id: 'my-2027',   label: 'My 2027',         ic: 'target' },
  { id: 'history',   label: 'History',         ic: 'history' },
  { id: 'settings',  label: 'Settings',        ic: 'settings' },
];

const App = {
  current: null,

  route() {
    const id = location.hash.replace(/^#\/?/, '') || 'overview';
    return Pages[id] ? id : 'overview';
  },

  go(id) { location.hash = `#/${id}`; },

  render() {
    const id = this.route();
    const changed = id !== this.current;
    this.current = id;
    const page = Pages[id];
    const view = document.getElementById('view');
    const scrollY = window.scrollY;

    view.innerHTML = page.render();
    if (changed) {
      view.classList.remove('view-enter');
      void view.offsetWidth;
      view.classList.add('view-enter');
    } else {
      view.classList.remove('view-enter');
    }
    if (page.mount) page.mount(view);

    this.renderSidebar();
    document.title = `${page.title} · JerJer`;
    document.getElementById('topbar-title').textContent = page.title;

    if (changed) {
      window.scrollTo(0, 0);
      document.getElementById('app').classList.remove('nav-open');
    } else {
      window.scrollTo(0, scrollY);
    }
  },

  renderSidebar() {
    const s = todayStats();
    const badges = { schedule: s.pending || null, reminders: upcomingReminders(7).length || null };
    const item = n => `
      <a class="nav-item ${n.id === this.current ? 'active' : ''}" href="#/${n.id}" data-tip="${n.label}" ${n.id === this.current ? 'aria-current="page"' : ''}>
        ${icon(n.ic, 18)}<span class="nav-text">${n.label}</span>
        ${badges[n.id] ? `<span class="nav-badge">${badges[n.id]}</span>` : ''}
      </a>`;
    document.getElementById('sidebar').innerHTML = `
      <a class="brand" href="#/overview" aria-label="JerJer home">
        ${LOGO}
        <div class="brand-text"><div class="brand-name">JerJer</div><div class="brand-tag">Life command center</div></div>
      </a>
      <div class="nav-label">Menu</div>
      <nav class="nav" aria-label="Main">${NAV.slice(0, 6).map(item).join('')}</nav>
      <div class="nav-label">General</div>
      <nav class="nav" aria-label="General">${NAV.slice(6).map(item).join('')}</nav>
      <div class="sidebar-spacer"></div>
      <div class="side-progress">
        <div class="side-progress-top"><span>Today’s progress</span><strong class="num">${s.pct}%</strong></div>
        ${UI.progress(s.pct, { size: 'sm' })}
        <div class="side-progress-foot">${s.completed} of ${s.total} tasks <span class="kbd-dot"></span> ${icon('flame', 12)} ${State.streak}-day streak</div>
      </div>
      <a class="profile" href="#/settings" data-tip="${U.esc(State.user.fullName)}">
        <span class="avatar">${U.initials(State.user.fullName)}</span>
        <div class="profile-meta"><div class="profile-name">${U.esc(State.user.fullName)}</div><div class="profile-sub">Personal workspace</div></div>
        ${icon('chevron-right', 16)}
      </a>`;
  },

  applyTheme() {
    const t = State.settings.theme;
    const resolved = t === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;
    document.documentElement.dataset.theme = resolved;
  },
};

/* ---------------- Helpers ---------------- */
function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => o[k], obj);
  target[last] = typeof value === 'function' ? value(target[last]) : value;
  return target[last];
}

/* ---------------- Global actions ---------------- */
Object.assign(Actions, {
  seg(el) { State.ui[el.dataset.group] = el.dataset.value; App.render(); },
  'nav-toggle'() { document.getElementById('app').classList.toggle('nav-open'); },
  'nav-close'() { document.getElementById('app').classList.remove('nav-open'); },
  go(el) { App.go(el.dataset.to); },
  toast(el) { UI.toast(el.dataset.msg, el.dataset.icon || 'info'); },

  'toggle-setting'(el) {
    const v = setPath(State.settings, el.dataset.path, x => !x);
    el.classList.toggle('on', v);
    el.setAttribute('aria-checked', v);
  },

  'toggle-task'(el) {
    const t = State.tasks.find(x => x.id === el.dataset.id);
    if (!t) return;
    if (t.status === 'completed') { t.status = 'pending'; UI.toast('Marked as pending', 'clock'); }
    else { t.status = 'completed'; delete t.reason; UI.toast(`Completed: ${U.esc(t.title)}`); }
    App.render();
  },

  'skip-task'(el) { openSkipModal(el.dataset.id); },
  'add-task'(el) { openTaskModal({ date: el.dataset.date }); },
  'add-reminder'() { openReminderModal(); },
});

/* ---------------- Shared modals ---------------- */
function openTaskModal(preset = {}) {
  const date = preset.date || (App.current === 'schedule' ? State.ui.scheduleDate : U.todayIso());
  UI.modal({
    title: 'New task',
    sub: 'Plan an activity and give it a time slot.',
    ic: 'plus',
    submit: 'Add task',
    body: `
      <div class="form-grid">
        <div class="field span-2"><label for="f-title">Task name</label>
          <input class="input" id="f-title" name="title" placeholder="e.g. Evening run, Study session" autofocus autocomplete="off"></div>
        <div class="field"><label for="f-date">Date</label><input class="input" id="f-date" type="date" name="date" value="${date}"></div>
        <div class="field"><label for="f-cat">Category</label>
          <select class="select" id="f-cat" name="category">${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('')}</select></div>
        <div class="field"><label for="f-start">Start time</label><input class="input" id="f-start" type="time" name="start" value="18:00"></div>
        <div class="field"><label for="f-end">End time</label><input class="input" id="f-end" type="time" name="end" value="19:00"></div>
        <div class="field span-2"><span class="field-label">Repeat</span>
          <div class="opt-group">${['Once', 'Daily', 'Weekdays', 'Weekly'].map((o, i) => UI.opt('repeat', o, i === 0)).join('')}</div></div>
        <div class="field"><label for="f-deadline">Deadline <span class="subtle">(optional)</span></label><input class="input" id="f-deadline" type="time" name="deadline"></div>
        <div class="field"><label for="f-remind">Remind me</label>
          <select class="select" id="f-remind" name="remind"><option>At start time</option><option selected>10 minutes before</option><option>30 minutes before</option><option>1 hour before</option><option>No reminder</option></select></div>
        <div class="field span-2"><label for="f-note">Notes</label><textarea class="textarea" id="f-note" name="note" placeholder="Add details, links or a checklist…"></textarea></div>
      </div>`,
    onSubmit(data, form) {
      if (!data.title.trim()) return UI.invalid(form, 'title');
      State.tasks.push({
        id: U.uid('t'), date: data.date || U.todayIso(), start: data.start || '09:00', end: data.end || data.start || '10:00',
        title: data.title.trim(), category: data.category, status: 'pending',
        ...(data.deadline ? { deadline: data.deadline } : {}), ...(data.note.trim() ? { note: data.note.trim() } : {}),
      });
      UI.toast(`Added “${U.esc(data.title.trim())}” to ${U.relDay(data.date).toLowerCase() === 'today' ? 'today' : U.fmtShort(U.parse(data.date))}`);
      App.render();
    },
  });
}

function openReminderModal() {
  const advance = ['At time of event', '10 minutes before', '1 hour before', '1 day before', '1 week before'];
  UI.modal({
    title: 'New reminder',
    sub: 'Never miss a deadline, bill or important event.',
    ic: 'bell',
    submit: 'Add reminder',
    body: `
      <div class="form-grid">
        <div class="field span-2"><label for="r-title">Title</label>
          <input class="input" id="r-title" name="title" placeholder="e.g. Pay credit card bill" autofocus autocomplete="off"></div>
        <div class="field"><label for="r-type">Type</label>
          <select class="select" id="r-type" name="type">${Object.entries(REMINDER_TYPES).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join('')}</select></div>
        <div class="field"><label for="r-cat">Category</label>
          <select class="select" id="r-cat" name="category">${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}">${c.label}</option>`).join('')}</select></div>
        <div class="field"><label for="r-date">Date</label><input class="input" id="r-date" type="date" name="date" value="${U.iso(U.addDays(U.today(), 1))}"></div>
        <div class="field"><label for="r-time">Time</label><input class="input" id="r-time" type="time" name="time" value="09:00"></div>
        <div class="field span-2"><span class="field-label">Priority</span>
          <div class="opt-group">
            ${UI.opt('priority', 'high', false, { label: 'High', tone: 'red' })}
            ${UI.opt('priority', 'medium', true, { label: 'Medium', tone: 'amber' })}
            ${UI.opt('priority', 'low', false, { label: 'Low', tone: 'gray' })}
          </div></div>
        <div class="field span-2"><span class="field-label">Advance reminders</span>
          <div class="opt-group">${advance.map(a => UI.opt('advance', a, a === '1 day before', { type: 'checkbox' })).join('')}</div>
          <span class="field-hint">You’ll be notified at each selected interval (notifications are not active in this prototype).</span></div>
        <div class="field span-2"><label for="r-note">Notes</label><textarea class="textarea" id="r-note" name="note" placeholder="Optional details…"></textarea></div>
      </div>`,
    onSubmit(data, form) {
      if (!data.title.trim()) return UI.invalid(form, 'title');
      State.reminders.push({
        id: U.uid('r'), title: data.title.trim(), type: data.type, category: data.category,
        date: data.date || U.todayIso(), time: data.time || null, priority: data.priority || 'medium',
        advance: data.advance ? [].concat(data.advance) : [], note: data.note.trim(), done: false,
      });
      UI.toast(`Reminder set for ${U.fmtShort(U.parse(data.date))}`, 'bell');
      App.render();
    },
  });
}

function openSkipModal(taskId) {
  const t = State.tasks.find(x => x.id === taskId);
  if (!t) return;
  UI.modal({
    title: 'Skip this activity?',
    sub: `${U.esc(t.title)} · ${U.time12(t.start)}`,
    ic: 'skip',
    size: 'sm',
    submit: 'Skip activity',
    body: `
      <div class="field"><span class="field-label">What got in the way?</span>
        <div class="opt-group">${SKIP_REASONS.map((r, i) => UI.opt('reason', r, i === 0)).join('')}</div></div>
      <div class="field" style="margin-top:16px"><label for="s-note">Note <span class="subtle">(optional)</span></label>
        <textarea class="textarea" id="s-note" name="note" placeholder="Reflect briefly — it helps spot patterns in History."></textarea></div>`,
    onSubmit(data) {
      t.status = 'skipped';
      t.reason = data.note.trim() ? `${data.reason} — ${data.note.trim()}` : data.reason;
      UI.toast('Activity skipped and logged to History', 'skip');
      App.render();
    },
  });
}

/* ---------------- Boot ---------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = Actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]');
  if (el && Actions[el.dataset.change]) Actions[el.dataset.change](el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-input]');
  if (el && Actions[el.dataset.input]) Actions[el.dataset.input](el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { UI.closeModal(); Actions['nav-close'](); }
});
window.addEventListener('hashchange', () => App.render());
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => App.applyTheme());

document.addEventListener('DOMContentLoaded', () => {
  App.applyTheme();
  App.render();
});
