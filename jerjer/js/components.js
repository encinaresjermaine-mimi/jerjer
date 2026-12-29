/* ==========================================================================
   JerJer — Reusable UI components (return HTML strings)
   ========================================================================== */
const UI = {
  btn(label, { ic, variant = 'secondary', size, action, attrs = '', type = 'button' } = {}) {
    return `<button type="${type}" class="btn btn-${variant} ${size ? 'btn-' + size : ''}" ${action ? `data-action="${action}"` : ''} ${attrs}>${ic ? icon(ic, size === 'sm' ? 15 : 16) : ''}${label ? `<span>${label}</span>` : ''}</button>`;
  },

  iconBtn(ic, { action, attrs = '', label = '', cls = '', size = 17 } = {}) {
    return `<button type="button" class="icon-btn ${cls}" ${action ? `data-action="${action}"` : ''} aria-label="${label}" title="${label}" ${attrs}>${icon(ic, size)}</button>`;
  },

  badge(text, tone = 'gray', { dot = false, ic } = {}) {
    return `<span class="badge t-${tone}">${dot ? '<i class="dot"></i>' : ''}${ic ? icon(ic, 12) : ''}${text}</span>`;
  },

  progress(pct, { tone = 'green', size = '' } = {}) {
    const p = Math.min(100, Math.max(0, pct));
    return `<div class="progress ${size}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span class="t-${tone}" style="width:${p}%"></span></div>`;
  },

  ring(pct, { size = 120, stroke = 10, value, sub, tone = 'green' } = {}) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
    const fs = Math.round(size * 0.22);
    return `<div class="ring t-${tone}" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" aria-hidden="true">
        <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"/>
        <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${off}" style="--c:${c}"/>
      </svg>
      <div class="ring-label"><div class="ring-value" style="font-size:${fs}px">${value ?? pct + '%'}</div>${sub ? `<div class="ring-sub">${sub}</div>` : ''}</div>
    </div>`;
  },

  pageHeader({ eyebrow, title, sub, actions }) {
    return `<header class="page-head">
      <div>${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}<h1 class="page-title">${title}</h1>${sub ? `<p class="page-sub">${sub}</p>` : ''}</div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ''}
    </header>`;
  },

  card({ title, sub, ic, action, body, cls = '', attrs = '' }) {
    const head = title
      ? `<header class="card-head"><div><h3 class="card-title">${ic ? icon(ic, 16) : ''}${title}</h3>${sub ? `<p class="card-sub">${sub}</p>` : ''}</div>${action || ''}</header>`
      : '';
    return `<section class="card ${cls}" ${attrs}>${head}${body}</section>`;
  },

  link(label, href) {
    return `<a class="link-btn" href="${href}">${label}${icon('chevron-right', 14)}</a>`;
  },

  stat({ label, value, ic, tone = 'gray', meta }) {
    return `<section class="card stat">
      <div class="stat-top"><span class="stat-label">${label}</span><span class="icon-tile sm t-${tone}">${icon(ic, 16)}</span></div>
      <div class="stat-value num">${value}</div>
      ${meta ? `<div class="stat-meta">${meta}</div>` : ''}
    </section>`;
  },

  seg(group, items, active) {
    return `<div class="seg" role="tablist">${items.map(it => `
      <button type="button" role="tab" class="${it.value === active ? 'active' : ''}" aria-selected="${it.value === active}"
        data-action="seg" data-group="${group}" data-value="${it.value}">
        ${it.ic ? icon(it.ic, 14) : ''}${it.label}${it.count != null ? `<span class="count">${it.count}</span>` : ''}
      </button>`).join('')}</div>`;
  },

  chips(group, items, active) {
    return `<div class="chips" role="tablist">${items.map(it => `
      <button type="button" role="tab" class="chip ${it.value === active ? 'active' : ''}" aria-selected="${it.value === active}"
        data-action="seg" data-group="${group}" data-value="${it.value}">
        ${it.label}${it.count != null ? `<span class="count">${it.count}</span>` : ''}
      </button>`).join('')}</div>`;
  },

  toggle(on, { action, attrs = '', label = '', size = '' } = {}) {
    return `<button type="button" class="switch ${size} ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${label}" ${action ? `data-action="${action}"` : ''} ${attrs}></button>`;
  },

  catTag(cat, map = CATEGORIES) {
    const c = map[cat] || { label: cat, tone: 'gray' };
    return `<span class="cat-tag t-${c.tone}"><i></i>${c.label}</span>`;
  },

  status(s) {
    const map = {
      completed: ['Completed', 'green', 'check'],
      pending: ['Pending', 'gray', 'clock'],
      skipped: ['Skipped', 'red', 'skip'],
      rescheduled: ['Rescheduled', 'amber', 'repeat'],
      overdue: ['Overdue', 'amber', 'alert'],
      next: ['Up next', 'green', 'arrow-right'],
    };
    const [label, tone, ic] = map[s] || map.pending;
    return UI.badge(label, tone, { ic });
  },

  prio(p) {
    const pr = PRIORITY[p];
    return `<span class="prio t-${pr.tone}"><span class="prio-bars">${[1, 2, 3].map(i => `<i class="${i <= pr.level ? 'on' : ''}"></i>`).join('')}</span>${pr.label}</span>`;
  },

  opt(name, value, checked, { type = 'radio', label, tone = '' } = {}) {
    return `<label class="opt ${tone ? 't-' + tone : ''}"><input type="${type}" name="${name}" value="${U.esc(value)}" ${checked ? 'checked' : ''}><span>${label || value}</span></label>`;
  },

  empty(ic, title, text) {
    return `<div class="empty"><span class="icon-tile lg">${icon(ic, 22)}</span><div class="empty-title">${title}</div><div>${text}</div></div>`;
  },

  /* ---------------- Modal ---------------- */
  modal({ title, sub, ic, body, submit = 'Save', cancel = 'Cancel', onSubmit, size = '', footer = true }) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-overlay">
        <form class="modal ${size}" novalidate role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-head">
            <div class="modal-head-main">
              ${ic ? `<span class="icon-tile sm t-green">${icon(ic, 16)}</span>` : ''}
              <div><h2 class="modal-title" id="modal-title">${title}</h2>${sub ? `<p class="modal-sub">${sub}</p>` : ''}</div>
            </div>
            <button type="button" class="icon-btn" data-modal-close aria-label="Close">${icon('x', 18)}</button>
          </div>
          <div class="modal-body">${body}</div>
          ${footer ? `<div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-modal-close>${cancel}</button>
            <button type="submit" class="btn btn-primary">${submit}</button>
          </div>` : ''}
        </form>
      </div>`;
    const overlay = root.firstElementChild;
    const form = overlay.querySelector('form');
    overlay.addEventListener('mousedown', e => { if (e.target === overlay) UI.closeModal(); });
    overlay.querySelectorAll('[data-modal-close]').forEach(b => b.addEventListener('click', UI.closeModal));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = {};
      for (const [k, v] of new FormData(form).entries()) {
        data[k] = k in data ? [].concat(data[k], v) : v;
      }
      const result = onSubmit ? onSubmit(data, form) : undefined;
      if (result !== false) UI.closeModal();
    });
    document.body.classList.add('modal-open');
    setTimeout(() => {
      const f = form.querySelector('[autofocus]') || form.querySelector('input:not([type=hidden]), select, textarea');
      if (f) f.focus();
    }, 60);
    return overlay;
  },

  closeModal() {
    const o = document.querySelector('.modal-overlay');
    if (!o || o.classList.contains('closing')) return;
    o.classList.add('closing');
    setTimeout(() => { o.remove(); document.body.classList.remove('modal-open'); }, 160);
  },

  invalid(form, name) {
    const el = form.querySelector(`[name="${name}"]`);
    if (!el) return false;
    el.classList.remove('invalid');
    void el.offsetWidth;
    el.classList.add('invalid');
    el.focus();
    return false;
  },

  /* ---------------- Toast ---------------- */
  toast(msg, ic = 'check-circle') {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = `${icon(ic, 17)}<span>${msg}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2600);
  },
};
