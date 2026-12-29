/* ==========================================================================
   JerJer — Utilities (dates, formatting, escaping)
   ========================================================================== */
const U = (() => {
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const MON = MONTHS.map(m => m.slice(0, 3));
  const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const DAY = DAYS.map(d => d.slice(0, 3));

  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const todayIso = () => iso(today());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  /** Whole days from a to b (b - a). */
  const diffDays = (a, b) => Math.round((parse(iso(b)) - parse(iso(a))) / 86400000);
  const daysUntil = s => diffDays(today(), parse(s));

  const relDay = s => {
    const n = daysUntil(s);
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n === -1) return 'Yesterday';
    if (n > 1 && n < 7) return `In ${n} days`;
    if (n >= 7 && n < 14) return 'Next week';
    if (n >= 14) return `In ${Math.round(n / 7)} weeks`;
    return `${-n} days ago`;
  };

  const minutes = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const time12 = t => {
    if (!t) return 'All day';
    const [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  const timeParts = t => { const [h, m] = t.split(':').map(Number); return { hm: `${h % 12 || 12}:${pad(m)}`, ap: h >= 12 ? 'PM' : 'AM' }; };
  const duration = (a, b) => {
    const m = Math.max(0, minutes(b) - minutes(a));
    const h = Math.floor(m / 60), r = m % 60;
    return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`;
  };
  const humanMins = m => {
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), r = m % 60;
    if (d) return `${d}d ${h}h`;
    if (h) return `${h}h ${r}m`;
    return `${r}m`;
  };

  const peso = n => '₱' + Math.round(n).toLocaleString('en-US');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const uid = (p = 'x') => p + Math.random().toString(36).slice(2, 9);
  const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 5) return 'Good night';
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };
  const fmtLong = d => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  const fmtShort = d => `${MON[d.getMonth()]} ${d.getDate()}`;
  const fmtDay = d => `${DAYS[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
  const startOfWeek = d => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); x.setHours(0, 0, 0, 0); return x; };

  return {
    MONTHS, MON, DAYS, DAY, pad, iso, parse, today, todayIso, addDays, diffDays, daysUntil, relDay,
    minutes, nowMin, time12, timeParts, duration, humanMins, peso, esc, pct, uid, initials,
    greeting, fmtLong, fmtShort, fmtDay, startOfWeek,
  };
})();
