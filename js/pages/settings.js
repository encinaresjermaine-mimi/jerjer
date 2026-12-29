/* ==========================================================================
   Screen: Settings — profile, appearance, notifications & preferences
   ========================================================================== */
Pages.settings = {
  title: 'Settings',

  render() {
    const u = State.user;
    const s = State.settings;
    const n = s.notifications;

    const themeOpt = (id, label, prevCls) => `
      <button type="button" class="theme-opt ${s.theme === id ? 'active' : ''}" data-action="st-theme" data-theme="${id}">
        <div class="theme-prev ${prevCls}"><span class="s"></span><span class="c"><i></i><i></i><i class="g"></i></span></div>
        <div class="theme-opt-label"><span>${label}</span>${s.theme === id ? icon('check', 15) : ''}</div>
      </button>`;

    const switchRow = (path, title, desc, val) => `
      <div class="set-row">
        <div><div class="set-title">${title}</div><div class="set-desc">${desc}</div></div>
        ${UI.toggle(val, { action: 'toggle-setting', attrs: `data-path="${path}"`, label: title })}
      </div>`;

    const selectRow = (key, title, desc, opts, val) => `
      <div class="set-row">
        <div><div class="set-title">${title}</div><div class="set-desc">${desc}</div></div>
        <select class="select" data-change="st-select" data-key="${key}" aria-label="${title}">
          ${opts.map(o => `<option value="${o}" ${o === val ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
      </div>`;

    return `
      ${UI.pageHeader({
        eyebrow: `${icon('settings', 14)} Preferences`,
        title: 'Settings',
        sub: 'Customize how JerJer looks, feels and organizes your day.',
      })}

      <div class="st-wrap stack">
        ${UI.card({
          title: 'Account & profile', ic: 'user',
          action: UI.btn('Edit profile', { ic: 'edit', size: 'sm', action: 'st-edit-profile' }),
          body: `
            <div class="st-profile">
              <span class="avatar lg">${U.initials(u.fullName)}</span>
              <div style="min-width:0">
                <div style="font-size:17px;font-weight:650;letter-spacing:-0.015em">${U.esc(u.fullName)}</div>
                <div class="muted" style="font-size:13px;margin-top:2px">${U.esc(u.email)}</div>
                <div class="subtle" style="font-size:12px;margin-top:4px;display:flex;align-items:center;gap:6px">${icon('pin', 12)}${U.esc(u.location)} <span class="kbd-dot"></span> Personal workspace</div>
              </div>
            </div>
            <div class="note">${icon('info', 15)}<span>Sign-in, cloud sync and account security will be connected when backend development begins.</span></div>`,
        })}

        ${UI.card({
          title: 'Appearance', ic: 'moon', sub: 'Dark theme is the default for comfortable, low-glare focus',
          body: `
            <div class="theme-opts">
              ${themeOpt('dark', 'Dark', 'prev-dark')}
              ${themeOpt('light', 'Light', 'prev-light')}
              ${themeOpt('system', 'System', 'prev-system')}
            </div>`,
        })}

        ${UI.card({
          title: 'General preferences', ic: 'globe',
          body: selectRow('weekStart', 'Start of week', 'Used in the weekly schedule view', ['Monday', 'Sunday'], s.weekStart)
            + selectRow('timeFormat', 'Time format', 'How hours are displayed across JerJer', ['12h', '24h'], s.timeFormat)
            + selectRow('currency', 'Currency', 'Used for Savings Goals and targets', ['PHP (₱)', 'USD ($)', 'EUR (€)', 'JPY (¥)'], s.currency === 'PHP' ? 'PHP (₱)' : s.currency),
        })}

        ${UI.card({
          title: 'Notifications', ic: 'bell', sub: 'Visual preview — real push notifications are disabled in this prototype',
          body: switchRow('notifications.tasks', 'Task reminders', 'Notify before scheduled activities begin', n.tasks)
            + switchRow('notifications.deadlines', 'Deadline alerts', 'Advance warnings for high-priority deadlines', n.deadlines)
            + switchRow('notifications.digest', 'Daily morning digest', 'Overview of today’s schedule at 6:00 AM', n.digest)
            + switchRow('notifications.savings', 'Savings nudges', 'Monthly reminders to log your contributions', n.savings)
            + switchRow('notifications.alarmSound', 'Challenge alarm audio', 'Play ringtone until wake-up challenge is complete', n.alarmSound),
        })}

        ${UI.card({
          title: 'Prototype status', ic: 'sparkles',
          body: `
            <div class="set-row">
              <div>
                <div class="set-title">Frontend visual prototype</div>
                <div class="set-desc">All schedules, reminders, savings, alarms and 2027 goals use local mock data in memory. Reload the page anytime to restore the original sample data.</div>
              </div>
              ${UI.btn('Reload sample data', { ic: 'repeat', size: 'sm', action: 'st-reset' })}
            </div>`,
        })}
      </div>`;
  },
};

Object.assign(Actions, {
  'st-theme'(el) {
    State.settings.theme = el.dataset.theme;
    App.applyTheme();
    UI.toast(`Theme set to ${el.dataset.theme}`, el.dataset.theme === 'light' ? 'sun' : 'moon');
    App.render();
  },
  'st-select'(el) {
    State.settings[el.dataset.key] = el.value;
    UI.toast('Preference updated', 'check-circle');
  },
  'st-edit-profile'() {
    const u = State.user;
    UI.modal({
      title: 'Edit profile', sub: 'Update how your name appears in JerJer.', ic: 'user', submit: 'Save changes', size: 'sm',
      body: `<div class="form-grid">
        <div class="field span-2"><label for="p-name">Display name</label><input class="input" id="p-name" name="name" value="${U.esc(u.name)}" autofocus></div>
        <div class="field span-2"><label for="p-full">Full name</label><input class="input" id="p-full" name="fullName" value="${U.esc(u.fullName)}"></div>
        <div class="field span-2"><label for="p-email">Email</label><input class="input" id="p-email" type="email" name="email" value="${U.esc(u.email)}"></div>
        <div class="field span-2"><label for="p-loc">Location</label><input class="input" id="p-loc" name="location" value="${U.esc(u.location)}"></div>
      </div>`,
      onSubmit(data, form) {
        if (!data.name.trim()) return UI.invalid(form, 'name');
        u.name = data.name.trim();
        u.fullName = data.fullName.trim() || u.name;
        u.email = data.email.trim() || u.email;
        u.location = data.location.trim() || u.location;
        UI.toast('Profile updated');
        App.render();
      },
    });
  },
  'st-reset'() { location.reload(); },
});
