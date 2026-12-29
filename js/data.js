/* ==========================================================================
   JerJer — Mock data & in-memory state
   Everything here is sample data. Dates are generated relative to "today"
   so the prototype always looks current.
   ========================================================================== */

const CATEGORIES = {
  health:   { label: 'Health',   tone: 'green',  icon: 'activity' },
  learning: { label: 'Learning', tone: 'blue',   icon: 'book' },
  project:  { label: 'Project',  tone: 'violet', icon: 'code' },
  work:     { label: 'Work',     tone: 'amber',  icon: 'briefcase' },
  finance:  { label: 'Finance',  tone: 'teal',   icon: 'wallet' },
  personal: { label: 'Personal', tone: 'gray',   icon: 'heart' },
};

const GOAL_CATS = {
  health:   { label: 'Health',   tone: 'green',  icon: 'activity' },
  career:   { label: 'Career',   tone: 'violet', icon: 'briefcase' },
  finance:  { label: 'Finance',  tone: 'teal',   icon: 'wallet' },
  learning: { label: 'Learning', tone: 'blue',   icon: 'book' },
  personal: { label: 'Personal', tone: 'amber',  icon: 'heart' },
};

const REMINDER_TYPES = {
  deadline: { label: 'Deadline', icon: 'flag' },
  event:    { label: 'Event',    icon: 'star' },
  bill:     { label: 'Bill',     icon: 'receipt' },
  personal: { label: 'Personal', icon: 'bell' },
};

const PRIORITY = {
  high:   { label: 'High',   tone: 'red',   level: 3 },
  medium: { label: 'Medium', tone: 'amber', level: 2 },
  low:    { label: 'Low',    tone: 'gray',  level: 1 },
};

const CHALLENGES = {
  jumping: { name: 'Jumping jacks', icon: 'activity',   unit: 'reps',     min: 5, max: 100, step: 5, desc: 'Complete jumping jacks to dismiss. Your phone’s motion sensors will count each rep.' },
  squats:  { name: 'Squats',        icon: 'dumbbell',   unit: 'reps',     min: 5, max: 60,  step: 5, desc: 'Do full squats with your phone in hand to turn the alarm off.' },
  pushups: { name: 'Push-ups',      icon: 'zap',        unit: 'reps',     min: 5, max: 50,  step: 5, desc: 'Place the phone under your chest and complete push-ups.' },
  steps:   { name: 'Walk steps',    icon: 'footprints', unit: 'steps',    min: 20, max: 300, step: 10, desc: 'Get out of bed and walk until the step goal is reached.' },
  math:    { name: 'Math problems', icon: 'calculator', unit: 'problems', min: 1, max: 10,  step: 1, desc: 'Solve quick arithmetic problems to prove you’re awake.' },
  shake:   { name: 'Shake phone',   icon: 'phone',      unit: 'shakes',   min: 10, max: 100, step: 10, desc: 'Shake your phone firmly until the counter is complete.' },
  none:    { name: 'No challenge',  icon: 'bell',       unit: '',         min: 0, max: 0,   step: 0, desc: 'A standard alarm — dismiss it with a single tap.' },
};

const SKIP_REASONS = ['Overslept', 'Work ran late', 'Low energy', 'Bad weather', 'Unexpected errand', 'Felt unwell'];
const RESCHEDULE_REASONS = ['Schedule conflict', 'Prioritized a deadline', 'Meeting moved'];

const QUOTES = [
  ['You do not rise to the level of your goals. You fall to the level of your systems.', 'James Clear'],
  ['Discipline is choosing between what you want now and what you want most.', 'Augusta F. Kantra'],
  ['What you do every day matters more than what you do once in a while.', 'Gretchen Rubin'],
  ['The secret of getting ahead is getting started.', 'Mark Twain'],
  ['Small daily improvements are the key to staggering long-term results.', 'Robin Sharma'],
];

const State = (() => {
  const T = U.today();
  const D = n => U.iso(U.addDays(T, n));
  let seq = 0;
  const id = p => `${p}${++seq}`;

  /* ---------------- Tasks ---------------- */
  const TODAY_TASKS = [
    ['05:30', '06:15', 'Morning workout', 'health', 'completed', { note: '30 jumping jacks · 3 km easy run' }],
    ['06:30', '07:00', 'Breakfast & daily planning', 'personal', 'completed'],
    ['08:00', '10:00', 'Deep work — JerJer UI prototype', 'project', 'completed', { note: 'Finalize dashboard layout and navigation' }],
    ['10:30', '12:00', 'Study: Data Structures', 'learning', 'completed', { note: 'Trees & graph traversal — practice set 4' }],
    ['12:30', '13:00', 'Lunch walk', 'health', 'skipped', { reason: 'Bad weather' }],
    ['14:00', '16:00', 'Client revisions', 'work', 'completed', { deadline: '17:00' }],
    ['16:30', '17:00', 'Read 20 pages — Deep Work', 'learning', 'completed'],
    ['19:00', '20:00', 'Gym — Upper body', 'health', 'pending'],
    ['21:00', '21:30', 'Review savings & weekly budget', 'finance', 'pending', { deadline: '21:30' }],
    ['22:30', '23:00', 'Journal & wind down', 'personal', 'pending'],
  ];

  // Weekly template, Monday (0) → Sunday (6)
  const WEEK = [
    [['05:30', '06:15', 'Morning run', 'health'], ['08:00', '10:00', 'Deep work — JerJer', 'project'], ['14:00', '15:00', 'Team sync', 'work'], ['19:00', '20:00', 'Gym — Legs', 'health'], ['21:00', '21:30', 'Weekly planning', 'personal']],
    [['05:30', '06:15', 'Jumping jacks + core', 'health'], ['09:00', '11:00', 'Study: Algorithms', 'learning'], ['13:00', '16:00', 'Client project', 'work'], ['20:00', '21:00', 'Personal project', 'project']],
    [['05:30', '06:15', 'Morning run', 'health'], ['08:00', '10:00', 'Deep work — JerJer', 'project'], ['10:30', '12:00', 'Study: Data Structures', 'learning'], ['19:00', '20:00', 'Gym — Upper body', 'health']],
    [['06:00', '06:45', 'Mobility & stretching', 'health'], ['09:00', '12:00', 'Client project', 'work'], ['15:00', '16:00', 'Japanese lesson', 'learning'], ['21:00', '21:30', 'Budget check-in', 'finance']],
    [['05:30', '06:15', 'Morning run', 'health'], ['08:00', '10:00', 'Deep work — JerJer', 'project'], ['14:00', '16:00', 'Submit weekly report', 'work', { deadline: '16:00' }], ['19:30', '21:30', 'Dinner with family', 'personal']],
    [['07:00', '08:30', 'Long run — 8 km', 'health'], ['10:00', '12:00', 'Personal project', 'project'], ['15:00', '16:00', 'Groceries & meal prep', 'personal']],
    [['08:00', '09:00', 'Yoga & recovery', 'health'], ['10:00', '11:00', 'Read & reflect', 'learning'], ['17:00', '18:00', 'Plan next week', 'personal'], ['20:00', '20:30', 'Savings deposit', 'finance']],
  ];

  const tasks = [];
  for (let off = -35; off <= 21; off++) {
    const date = U.addDays(T, off);
    const dIso = U.iso(date);
    if (off === 0) {
      TODAY_TASKS.forEach(([start, end, title, category, status, extra = {}]) =>
        tasks.push({ id: id('t'), date: dIso, start, end, title, category, status, ...extra }));
      continue;
    }
    const wd = (date.getDay() + 6) % 7;
    WEEK[wd].forEach(([start, end, title, category, extra = {}], i) => {
      let status = 'pending';
      const more = {};
      if (off < 0) {
        const h = (Math.abs(off) * 7 + i * 3) % 11;
        if (h === 4 || h === 9) {
          status = 'skipped';
          more.reason = SKIP_REASONS[(Math.abs(off) + i) % SKIP_REASONS.length];
        } else if (h === 7) {
          status = 'rescheduled';
          more.reason = RESCHEDULE_REASONS[(Math.abs(off) + i) % RESCHEDULE_REASONS.length];
          more.movedTo = `${U.fmtDay(U.addDays(date, 1))}, ${U.time12(start)}`;
        } else status = 'completed';
      }
      tasks.push({ id: id('t'), date: dIso, start, end, title, category, status, ...extra, ...more });
    });
  }

  /* ---------------- Reminders ---------------- */
  const reminders = [
    { title: 'Submit client revisions', type: 'deadline', off: 1, time: '17:00', priority: 'high', advance: ['1 day before', '2 hours before'], note: 'Final revised mockups + changelog for the client.', category: 'work' },
    { title: 'New Year’s Eve dinner with family', type: 'event', off: 2, time: '19:00', priority: 'medium', advance: ['1 day before'], category: 'personal' },
    { title: 'Electricity bill due', type: 'bill', off: 3, time: '12:00', priority: 'medium', advance: ['3 days before', '1 day before'], note: 'Approx. ₱2,850 — pay via app.', category: 'finance' },
    { title: 'Motorcycle savings deposit', type: 'personal', off: 4, time: '09:00', priority: 'medium', advance: ['At time of event'], category: 'finance' },
    { title: 'Data Structures final exam', type: 'deadline', off: 6, time: '08:00', priority: 'high', advance: ['1 week before', '1 day before', '1 hour before'], note: 'Room 304 · bring calculator and two pencils.', category: 'learning' },
    { title: 'Dentist appointment', type: 'event', off: 8, time: '15:30', priority: 'low', advance: ['1 day before'], category: 'personal' },
    { title: 'Mom’s birthday', type: 'event', off: 10, time: null, priority: 'high', advance: ['1 week before', '1 day before'], note: 'Order the cake by the weekend before.', category: 'personal' },
    { title: 'JerJer v0.1 design review', type: 'deadline', off: 12, time: '10:00', priority: 'medium', advance: ['1 day before'], category: 'project' },
    { title: 'Renew driver’s license', type: 'deadline', off: 17, time: '09:00', priority: 'medium', advance: ['1 week before'], category: 'personal' },
    { title: 'Internet bill due', type: 'bill', off: 19, time: '12:00', priority: 'low', advance: ['1 day before'], category: 'finance' },
    { title: 'Passport appointment — Japan trip', type: 'event', off: 31, time: '10:30', priority: 'high', advance: ['1 week before', '1 day before'], category: 'personal' },
  ].map(r => ({ id: id('r'), date: D(r.off), done: false, ...r }));

  /* ---------------- Savings ---------------- */
  const goals = [
    { id: 'g1', name: 'Motorcycle', note: 'Honda Click 125i', icon: 'bike', target: 90000, saved: 15000, monthly: 6500, targetDate: 'Dec 2027', tone: 'green' },
    { id: 'g2', name: 'Laptop upgrade', note: 'For development work', icon: 'laptop', target: 65000, saved: 28500, monthly: 4000, targetDate: 'Sep 2027', tone: 'blue' },
    { id: 'g3', name: 'Emergency fund', note: '6 months of expenses', icon: 'shield', target: 50000, saved: 32000, monthly: 3000, targetDate: 'Jun 2027', tone: 'teal' },
    { id: 'g4', name: 'Japan trip', note: 'Tokyo & Kyoto · Spring 2028', icon: 'plane', target: 120000, saved: 18000, monthly: 5000, targetDate: 'Mar 2028', tone: 'violet' },
    { id: 'g5', name: 'New phone', note: 'Replace current phone', icon: 'phone', target: 35000, saved: 9000, monthly: 2000, targetDate: 'Nov 2027', tone: 'amber' },
  ];
  const contributions = [
    [-2, 'g1', 2500, 'Freelance payment'], [-6, 'g3', 2000, 'Salary allocation'], [-9, 'g2', 1500, 'Side project income'],
    [-13, 'g1', 3000, 'Salary allocation'], [-16, 'g4', 1000, 'Round-up savings'], [-20, 'g5', 1500, 'Sold old headphones'],
    [-27, 'g1', 2500, 'Freelance payment'], [-30, 'g3', 1000, 'Salary allocation'], [-34, 'g2', 2000, 'Year-end bonus'],
    [-41, 'g1', 3000, 'Salary allocation'],
  ].map(([off, goal, amount, note]) => ({ id: id('c'), date: D(off), goal, amount, note }));

  /* ---------------- Alarms ---------------- */
  const alarms = [
    { id: 'a1', time: '05:30', label: 'Rise & move', days: [1, 2, 3, 4, 5], enabled: true, challenge: 'jumping', reps: 30, sound: 'Sunrise', snooze: 'Off', vibrate: true },
    { id: 'a2', time: '07:00', label: 'Weekend long run', days: [0, 6], enabled: true, challenge: 'squats', reps: 20, sound: 'Gentle chime', snooze: '5 min', vibrate: true },
    { id: 'a3', time: '13:30', label: 'Power nap end', days: [1, 3, 5], enabled: false, challenge: 'math', reps: 3, sound: 'Pulse', snooze: 'Off', vibrate: false },
    { id: 'a4', time: '21:30', label: 'Wind down', days: [0, 1, 2, 3, 4, 5, 6], enabled: true, challenge: 'none', reps: 0, sound: 'Soft bells', snooze: '10 min', vibrate: false },
  ];

  /* ---------------- My 2027 ---------------- */
  const vision = {
    mission: 'To build a disciplined, healthy, and financially independent life — one intentional day at a time.',
    statements: [
      'I wake up at 5:30 AM with energy and train at least five days a week.',
      'I ride my own motorcycle — fully paid for, no loans.',
      'I have ₱300,000 saved and a fully funded emergency fund.',
      'JerJer is live and runs my days — and helps others run theirs.',
      'I can hold a 10-minute conversation in Japanese.',
      'I journal nightly and have read 36 books this year.',
    ],
    goals: [
      { id: 'v1', title: 'Run a half marathon', cat: 'health', icon: 'activity', progress: 35, due: 'Oct 2027', milestones: [['Run 5K under 30 min', true], ['Run 10K without stopping', true], ['Complete a 15K long run', false], ['Race day — 21K', false]] },
      { id: 'v2', title: 'Save ₱300,000', cat: 'finance', icon: 'wallet', progress: 28, due: 'Dec 2027', milestones: [['Reach ₱50,000', true], ['Reach ₱100,000', false], ['Reach ₱200,000', false], ['Reach ₱300,000', false]] },
      { id: 'v3', title: 'Own my motorcycle', cat: 'finance', icon: 'bike', progress: 17, due: 'Dec 2027', milestones: [['Choose the model', true], ['Save ₱45,000 (50%)', false], ['Get license upgrade', false], ['Purchase in cash', false]] },
      { id: 'v4', title: 'Launch JerJer v1.0', cat: 'career', icon: 'code', progress: 12, due: 'Aug 2027', milestones: [['Design UI prototype', true], ['Build core scheduling', false], ['Beta with 10 users', false], ['Public launch', false]] },
      { id: 'v5', title: 'Land a senior developer role', cat: 'career', icon: 'briefcase', progress: 40, due: 'Sep 2027', milestones: [['Update portfolio', true], ['Ship 3 public projects', true], ['Mock interviews ×10', false], ['Accept an offer', false]] },
      { id: 'v6', title: 'Conversational Japanese', cat: 'learning', icon: 'globe', progress: 20, due: 'Dec 2027', milestones: [['Learn hiragana & katakana', true], ['Pass JLPT N5', false], ['Pass JLPT N4', false], ['10-min conversation', false]] },
      { id: 'v7', title: 'Read 36 books', cat: 'learning', icon: 'book', progress: 8, due: 'Dec 2027', milestones: [['Build a reading list', true], ['12 books by April', false], ['24 books by August', false], ['36 books by December', false]] },
      { id: 'v8', title: 'Strengthen family time', cat: 'personal', icon: 'heart', progress: 50, due: 'Ongoing', milestones: [['Weekly family dinner', true], ['Monthly day trip', false], ['Plan a family vacation', false]] },
      { id: 'v9', title: '300-day journaling habit', cat: 'personal', icon: 'edit', progress: 10, due: 'Dec 2027', milestones: [['Pick a journal format', true], ['30-day streak', false], ['100 entries', false], ['300 entries', false]] },
    ],
    roadmap: [
      { q: 'Q1 2027', range: 'January – March', active: true, items: ['Emergency fund complete', 'JerJer core features built', 'First 15K long run'] },
      { q: 'Q2 2027', range: 'April – June', items: ['Reach ₱100,000 saved', 'JerJer beta with 10 users', 'Pass JLPT N5'] },
      { q: 'Q3 2027', range: 'July – September', items: ['Laptop upgrade purchased', 'JerJer v1.0 public launch', 'Senior role offer'] },
      { q: 'Q4 2027', range: 'October – December', items: ['Half marathon race day', 'Buy the motorcycle', 'Year-end review on Dec 31'] },
    ],
  };

  /* ---------------- Accomplishments ---------------- */
  const accomplishments = [
    { title: 'Completed the JerJer UI concept', date: D(0), icon: 'sparkles', tone: 'violet' },
    { title: '14-day morning workout streak', date: D(-1), icon: 'flame', tone: 'amber' },
    { title: 'Reached ₱15,000 for the motorcycle', date: D(-2), icon: 'bike', tone: 'green' },
    { title: 'Finished reading “Atomic Habits”', date: D(-5), icon: 'book', tone: 'blue' },
    { title: 'Ran 10K without stopping', date: D(-12), icon: 'activity', tone: 'green' },
  ];

  return {
    user: { name: 'Jermaine', fullName: 'Jermaine Encinares', email: 'jermaine@example.com', location: 'Philippines' },
    tasks, reminders, goals, contributions, alarms, vision, accomplishments,
    featuredGoal: 'g1',
    streak: 14,
    settings: {
      theme: 'dark',
      reduceMotion: false,
      notifications: { tasks: true, deadlines: true, digest: true, savings: true, alarmSound: true },
      advance: { weekBefore: false, dayBefore: true, hourBefore: true, digest: true },
      weekStart: 'Monday',
      timeFormat: '12h',
      currency: 'PHP',
    },
    ui: {
      scheduleView: 'day',
      scheduleDate: U.iso(T),
      scheduleFilter: 'all',
      remTab: 'all',
      visionCat: 'all',
      historyTab: 'all',
      historyRange: '7',
      selectedAlarm: 'a1',
    },
  };
})();

/* ---------------- Selectors ---------------- */
function tasksOn(dIso) {
  return State.tasks.filter(t => t.date === dIso).sort((a, b) => a.start.localeCompare(b.start));
}
function statsFor(list) {
  const c = s => list.filter(t => t.status === s).length;
  const completed = c('completed');
  return { total: list.length, completed, pending: c('pending'), skipped: c('skipped'), rescheduled: c('rescheduled'), pct: U.pct(completed, list.length) };
}
function dayStats(dIso) { return statsFor(tasksOn(dIso)); }
function todayStats() { return dayStats(U.todayIso()); }
function isOverdue(t) {
  if (t.status !== 'pending') return false;
  const ti = U.todayIso();
  return t.date < ti || (t.date === ti && U.minutes(t.end) <= U.nowMin());
}
function nextTask() {
  const now = U.nowMin();
  return tasksOn(U.todayIso()).find(t => t.status === 'pending' && U.minutes(t.end) > now) || null;
}
function upcomingReminders(days = 7) {
  return State.reminders
    .filter(r => !r.done && U.daysUntil(r.date) >= 0 && U.daysUntil(r.date) <= days)
    .sort((a, b) => (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')));
}
function goalById(id) { return State.goals.find(g => g.id === id); }
function featuredGoal() { return goalById(State.featuredGoal) || State.goals[0]; }
function alarmById(id) { return State.alarms.find(a => a.id === id); }
function nextRing(alarm) {
  if (!alarm.enabled || !alarm.days.length) return null;
  const now = new Date();
  const nowM = now.getHours() * 60 + now.getMinutes();
  const am = U.minutes(alarm.time);
  for (let k = 0; k <= 7; k++) {
    const d = U.addDays(U.today(), k);
    if (alarm.days.includes(d.getDay()) && (k > 0 || am > nowM)) {
      return { mins: k * 1440 + am - nowM, date: d };
    }
  }
  return null;
}
