/* The work days of a shared garden: the week strip as a pattern, and one busy screen that is cleaned up step by step.
   calendar and weekStrip come from examples/web/week-strip.html. The people are invented and drawn here. */
const HAIR = {
  long: c => [`<path fill="${c}" d="M8 25V14a8 8 0 0 1 16 0v11Z"/>`, `<path fill="${c}" d="M9.800 14.500C9.500 8.500 12 6 16 6s6.500 2.500 6.200 8.500c-1.800-1-3.700-2.700-4.700-5-1.400 2.600-4.300 4.500-7.700 5Z"/>`],
  short: c => ['', `<path fill="${c}" d="M9.600 14C8.600 7.800 11.500 5 16 5s7.400 2.800 6.400 9c-.7-2-1.500-3.200-2.700-4-2.300.9-5.200.9-7.400 0-1.200.8-2 2-2.700 4Z"/>`],
  curly: c => ['', `<g fill="${c}"><circle cx="10.800" cy="11" r="3"/><circle cx="13" cy="7.800" r="3.200"/><circle cx="17" cy="6.800" r="3.300"/><circle cx="20.600" cy="9" r="3"/><circle cx="21.800" cy="12.200" r="2.300"/></g>`],
  bun: c => [`<circle cx="16" cy="4.600" r="3" fill="${c}"/>`, `<path fill="${c}" d="M9.800 13.500C9.300 8.300 12 6 16 6s6.700 2.300 6.200 7.500C20.500 11 18.500 9.800 16 9.800s-4.500 1.200-6.200 3.700Z"/>`],
  beard: c => ['', `<path fill="${c}" d="M9.800 13c-.6-5.400 2-7.800 6.200-7.800s6.800 2.400 6.200 7.800c-.8-2-1.700-3-2.900-3.600h-6.600c-1.200.6-2.100 1.600-2.900 3.600Z"/><path fill="${c}" d="M10.300 15.500c.3 4.600 2.500 6.700 5.700 6.700s5.400-2.100 5.700-6.700c-1.500 1.700-3.400 2.200-5.700 2.200s-4.200-.5-5.700-2.200Z"/>`],
};
const PEOPLE = {
  noa: { n: ['Noa', 'נועה'], look: ['#a9d3c0', '#1f6650', '#c79a80', 'long', '#33261f'] }, tom: { n: ['Tom', 'תום'], look: ['#b9d6ea', '#27597c', '#d8b7a3', 'short', '#6b5140'] },
  dana: { n: ['Dana', 'דנה'], look: ['#cdc4ec', '#4f4391', '#8d644f', 'curly', '#241c1a'] }, eli: { n: ['Eli', 'אלי'] },
  maya: { n: ['Maya', 'מאיה'], look: ['#b4dde0', '#1b6c74', '#b58769', 'bun', '#2a2220'] }, omar: { n: ['Omar', 'עומר'], look: ['#c3dcb8', '#3f6b34', '#a87a5e', 'beard', '#221b19'] }, ruth: { n: ['Ruth', 'רות'] },
};
const person = id => (PEOPLE[id] ? t(...PEOPLE[id].n) : t('You', 'אני'));
const portrait = id => {
  const p = PEOPLE[id]; if (!p || !p.look) return `<b class="ini ini-${id}">${person(id)[0]}</b>`;
  const [ground, shirt, skin, hair, dye] = p.look, [behind, front] = HAIR[hair](dye);
  return `<svg viewBox="0 0 32 32"><rect width="32" height="32" fill="${ground}"/>${behind}<path fill="${skin}" d="M13.200 18h5.600v6h-5.600Z"/><path fill="${shirt}" d="M4.500 33c0-7 3.500-9.800 8.300-10.300 1.700 1.700 4.700 1.700 6.400 0 4.800.5 8.300 3.300 8.300 10.300Z"/><ellipse cx="16" cy="14.300" rx="5.900" ry="6.700" fill="${skin}"/>${front}<path d="M13.600 14.300v.4M18.400 14.300v.4" stroke="#231a17" stroke-width="1.300" stroke-linecap="round"/></svg>`;
};
const listOf = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${rtl() ? 'ו' : 'and '}${a[a.length - 1]}`);
const faces = who => {
  const more = who.length > 3 ? who.length - 3 : 0, said = who.slice(0, more ? 3 : 9).map(person);
  if (more) said.push(rtl() ? `־${more} נוספים` : `${more} more`);
  return `<span class="faces" role="img" aria-label="${t('Coming', 'מגיעים')}: ${listOf(said)}">${who.slice(0, 3).map(id => `<i>${portrait(id)}</i>`).join('')}${more ? `<i class="rest" dir="ltr">+${more}</i>` : ''}</span>`;
};

/* Jobs lie around today in a rhythm of two weeks, so the demo is never out of date and has empty days too. */
const WORK = [
  { n: ['Water the beans', 'השקיית הפול'], at: ['08:00', '08:45'], where: ['Bed 4', 'ערוגה 4'], who: ['noa', 'tom', 'dana', 'eli', 'maya'] },
  { n: ['Build a compost box', 'בניית ארגז קומפוסט'], at: ['10:00', '12:00'], where: ['By the shed', 'ליד המחסן'], who: ['omar', 'ruth'] },
  { n: ['Plant out the leeks', 'שתילת הכרישות'], at: ['16:30', '17:30'], where: ['Bed 2', 'ערוגה 2'], who: ['maya', 'tom', 'ruth', 'noa'] },
  { n: ['Mend the back fence', 'תיקון הגדר האחורית'], at: ['09:00', '11:00'], where: ['By the gate', 'ליד השער'], who: ['dana', 'omar', 'eli'] },
  { n: ['Pick the courgettes', 'קטיף הקישואים'], at: ['17:00', '18:00'], where: ['Bed 3', 'ערוגה 3'], who: ['tom', 'dana'] },
];
const RHYTHM = { 0: [0, 1, 2], 1: [3], 4: [4, 0], 6: [1], 8: [2], 11: [3, 4], 13: [0] };
const jobsOn = (key, added = {}) => [...(RHYTHM[(((calendar.from(key) - calendar.today()) % 14) + 14) % 14] || []).map(i => WORK[i]), ...(added[key] || [])];
const jobName = j => (typeof j.n === 'string' ? j.n : t(...j.n));
const hours = j => (j.at[1] ? `<bdi>${j.at[0]}</bdi> ${t('to', 'עד')} <bdi>${j.at[1]}</bdi>` : `<bdi>${j.at[0]}</bdi>`);
const jobsText = n => (rtl() ? (n === 1 ? 'עבודה אחת' : `${n} עבודות`) : n === 1 ? '1 job' : `${n} jobs`);
const longDay = (key, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(rtl() ? 'he' : 'en-GB', { timeZone: 'UTC', ...o }).format(calendar.date(calendar.from(key)));
const emptyDay = (key, added) => {
  let next = null; for (let i = 1, n = calendar.from(key); i < 15 && !next; i++) if (jobsOn(calendar.key(n + i), added).length) next = calendar.key(n + i);
  return `<div class="freeday"><p>${t('Nothing planned on this day.', 'אין עבודות ביום הזה.')}</p>${next ? `<button class="btn btn-soft" data-next="${next}"><span>${t('Next', 'הבא')}: ${longDay(next)}</span></button>` : ''}</div>`;
};
const strip = (ph, root, o) => weekStrip(root, {
  locale: rtl() ? 'he' : 'en-GB', chosen: ph.day,
  words: rtl() ? { month: 'חודש', week: 'שבוע', today: 'היום', isToday: 'היום', none: 'אין עבודות', some: jobsText, back: { week: 'השבוע הקודם', month: 'החודש הקודם' }, on: { week: 'השבוע הבא', month: 'החודש הבא' } } : { some: jobsText, none: 'no jobs' }, ...o,
});

define({
  slug: 'week-strip', group: 'core', name: 'Week strip', ios: 'No system part. The nearest is the graphical date picker', android: 'No system part. The nearest is the date picker',
  use: 'A list that belongs to one day: work days, classes, bookings, a diary.',
  avoid: 'Picking one far date in a form. That is the system date picker, or a field to type in.',
  hint: { ios: 'Press a day, swipe the week, then press Month', android: 'Press a day, swipe the week, then press Month' },
  setup(ph) {
    ph.view.classList.add('with-cal');
    ph.view.innerHTML = nav({ title: t('Work days', 'ימי עבודה') }) + `<div class="body"><div class="cal"><section class="week" aria-label="${t('Calendar', 'לוח שנה')}"></section></div><h5>${t('Jobs', 'עבודות')}</h5><div class="jobs"></div></div>`;
    const box = ph.$('.jobs');
    ph.strip = strip(ph, ph.$('.week'), {
      count: key => jobsOn(key).length,
      onPick: key => { ph.day = key; const list = jobsOn(key); box.innerHTML = list.length ? list.map(j => `<article class="jobc"><b>${jobName(j)}</b><small>${hours(j)}, ${t(...j.where)}</small>${faces(j.who)}</article>`).join('') : emptyDay(key); },
    });
    box.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (b) { ph.strip.choose(b.dataset.next); ph.$('.week-day[aria-pressed=true]').focus({ preventScroll: true }); } });
  },
  async show(f) {
    const on = n => `.week-days:not(.is-leaving) [data-day="${calendar.today() + n}"]`; f.ph.strip.choose(calendar.key(calendar.today()));
    await f.drag('.week-win', -190 * side(), 0, 420, { fx: rtl() ? .2 : .8 }); await f.rest(700); await f.tap('.week-fold'); await f.rest(1000); await f.tap(on(8)); await f.rest(700); await f.tap('.week-fold'); await f.rest(900); await f.tap('.week-now'); await f.rest(400);
  },
  end: ph => ph.strip.view === 'week' && ph.strip.chosen === calendar.key(calendar.today()),
});

/* ---- Clean up a screen ----
   One screen that holds both versions of each part. data-until and data-from say at which change a part goes or comes. */
const CHANGES = [
  ['A first draft', 'Nothing here is broken, but everything is equally loud, so people have to read it all to find the next job.'],
  ['Space and corners', 'The calendar now uses the full width with a rounder corner, and the cards move closer together, so the eye sees two groups.', ['.cal', '.jobc']],
  ['The week first', 'One week is enough for most visits, so the jobs move up, and the month is one press away together with the arrows and Today.', ['.week']],
  ['Marks that mean something', 'A dot now means there is work on that day, and a word for the place replaces colour stripes that nobody could explain.', ['.week [role=grid]', '.meta']],
  ['Say it once', 'The calendar already shows the date, so the heading says what the list is and the cards keep only the time.', ['.jobs-h h5', '.meta']],
  ['The action beside its subject', 'The round plus covered a card and did not say what it adds, so a small button with a word now sits with the chosen day.', ['.week-add']],
  ['Faces and a number', 'Up to three faces and then a number show who is coming, where the old line only counted people.', ['.faces']],
  ['A bell with two states', 'The bell is now a switch for reminders, filled when it is on and crossed out when it is off, so it does not need a red dot.', ['.bell']],
  ['Names on the tabs', 'The four icons now come from one set, the active one is filled, and each place shows its name.', ['.tabs']],
];
const LAST = CHANGES.length - 1;

function setupClean(ph) {
  const st = ph.clean || (ph.clean = { step: 0, added: {}, remind: true }), places = [['beds', 'plot', t('Beds', 'ערוגות')], ['work', 'tasks', t('Work', 'עבודה')], ['harvest', 'basket', t('Harvest', 'יבול')], ['people', 'people', t('People', 'אנשים')]];
  st.tab = 'work'; ph.view.classList.add('has-tabs', 'clean', 'with-cal');
  ph.view.innerHTML = `${nav({ title: '', tools: `<button class="ib bell-old" data-until="7" aria-label="${t('Notifications', 'התראות')}">${icon('bell')}<em></em></button><button class="ib bell" data-from="7" data-do="bell" aria-label="${t('Remind me an hour before', 'תזכורת שעה לפני')}"></button>` })}
    <div class="body body-work"><div class="cal" data-k><section class="week" aria-label="${t('Work calendar', 'לוח העבודה')}"><button class="week-add" data-from="5" data-do="add">${icon('plus')}${t('Add job', 'עבודה חדשה')}</button></section></div>
    <div class="jobs-h" data-k><h5 data-until="4"></h5><small data-until="4"></small><h5 data-from="4">${t('Jobs', 'עבודות')}</h5></div><div class="jobs"></div></div><div class="body body-other" hidden></div>
    <button class="fab-old" data-until="5" data-do="add" aria-label="${t('Add', 'הוספה')}">${icon('plus')}</button>
    <nav class="tabs-old" data-until="8" aria-label="${t('Sections', 'אזורים')}">${places.map(([id, ic, label]) => `<button data-old="${id}" aria-label="${label}">${icon(ic)}</button>`).join('')}</nav>
    <div data-from="8">${tabBar(places.map(([id, ic, label]) => ({ id, icon: ic, label })), 'work')}</div>`;
  const work = ph.$('.body-work'), other = ph.$('.body-other'), box = ph.$('.jobs'), bell = ph.$('.bell'), list = key => jobsOn(key, st.added);
  const sync = () => { ph.$$('[data-until]').forEach(n => { n.hidden = st.step >= +n.dataset.until || (n.matches('.fab-old,.bell-old') && st.tab !== 'work'); }); ph.$$('[data-from]').forEach(n => { n.hidden = st.step < +n.dataset.from || (n === bell && st.tab !== 'work'); }); for (let i = 1; i <= LAST; i++) ph.view.classList.toggle('s' + i, st.step >= i); };
  const ring1 = () => { bell.setAttribute('aria-pressed', st.remind); bell.innerHTML = icon(st.remind ? 'bell' : 'belloff'); };
  const paint = key => {
    ph.day = key; const jobs = list(key);
    ph.$('.jobs-h h5').textContent = longDay(key, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); ph.$('.jobs-h small').textContent = jobsText(jobs.length);
    box.innerHTML = jobs.length ? jobs.map((j, i) => `<article class="jobc" data-k><i class="stripe stripe-${i % 3}" data-until="3"></i><b dir="auto">${jobName(j)}</b><small class="meta"><span data-until="4">${longDay(key, { day: 'numeric', month: 'short', year: 'numeric' })}, </span>${hours(j)}<span data-from="3">, ${t(...j.where)}</span></small><small class="heads" data-until="6">${icon('people')}${rtl() ? `${j.who.length} משתתפים` : `${j.who.length} participant${j.who.length === 1 ? '' : 's'}`}</small><span data-from="6">${faces(j.who)}</span></article>`).join('') : emptyDay(key, st.added);
    sync();
  };
  ring1(); ph.$('.nav-t').textContent = t('Work days', 'ימי עבודה');
  const week = ph.strip = strip(ph, ph.$('.week'), { view: st.step < 2 ? 'month' : 'week', count: key => list(key).length, onPick: paint });
  const place = tabs(ph, id => go(id));
  ph.replace = () => { if (st.step >= 8) place(true); };
  function go(id) {
    st.tab = id; const [, , label] = places.find(p => p[0] === id), pages = gardenPages();
    ph.$$('.tabs-old button').forEach(b => (b.dataset.old === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))); ph.$$('.tabs [data-tab]').forEach(b => (b.dataset.tab === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    work.hidden = id !== 'work'; other.hidden = !work.hidden; ph.view.classList.toggle('is-away', id !== 'work'); ph.$('.nav-t').textContent = id === 'work' ? t('Work days', 'ימי עבודה') : label; sync();
    if (!other.hidden) { other.scrollTop = 0; other.innerHTML = `<ul class="list">${id === 'people' ? Object.keys(PEOPLE).map(p => `<li><div class="row"><span class="pic pic-face">${portrait(p)}</span><span class="row-m"><b>${person(p)}</b><small>${jobsText(WORK.filter(j => j.who.includes(p)).length)}</small></span></div></li>`).join('') : pages[id === 'beds' ? 'beds' : 'log']()}</ul>`; }
  }
  go('work'); if (st.step >= 8) place(true);
  ph.view.addEventListener('click', e => { const o = e.target.closest('[data-old]'), n = e.target.closest('[data-next]'); if (o) go(o.dataset.old); if (n) { week.choose(n.dataset.next); ph.$('.week-day[aria-pressed=true]').focus({ preventScroll: true }); } });
  act(ph.view, {
    bell: () => { st.remind = !st.remind; ring1(); buzz(ph, 'tick'); if (!calm()) enter($('svg', bell), [{ transform: 'rotate(-12deg)' }, { transform: 'rotate(9deg)', offset: .5 }, { transform: 'none' }], 320); },
    add: () => newJob(ph, ph.day, job => { (st.added[ph.day] = st.added[ph.day] || []).push(job); week.update(); paint(ph.day); say(`${t('Added', 'נוסף')}: ${jobName(job)}`); const c = box.lastElementChild; c.scrollIntoView({ block: 'nearest' }); enter(c, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 260); }),
  });
  ph.toStep = (n, quiet) => {
    const from = st.step; if (st.tab !== 'work') go('work'); if (n === from) return; ph.$$('.changed').forEach(s => s.remove());
    const parts = ph.$$('[data-k]'), was = parts.map(p => [p.getBoundingClientRect(), getComputedStyle(p).borderRadius]);
    st.step = n; sync(); week.show(n < 2 ? 'month' : 'week'); if (n >= 8) place(true); if (Math.abs(n - from) > 1) work.scrollTop = 0;
    if (calm()) enter(ph.view, []);
    else {
      parts.forEach((p, i) => {
        const [r, round] = was[i], q = p.getBoundingClientRect(), dx = Math.max(0, (q.width - r.width) / 2), now = getComputedStyle(p).borderRadius, dy = r.top - q.top; if (!q.height || !r.height) return;
        if (Math.abs(dy) > .5 || dx || round !== now) p.animate([{ transform: `translateY(${dy}px)`, clipPath: `inset(0 ${dx}px 0 ${dx}px round ${round})` }, { transform: 'none', clipPath: `inset(0 0 0 0 round ${now})` }], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
      ph.$$(n > from ? `[data-from="${n}"]` : `[data-until="${from}"]`).forEach(p => { if (!p.hidden) enter(p, [{ opacity: 0 }, { opacity: 1 }], 260); });
    }
    if (!quiet && n === from + 1) ph.later(() => { if (st.step === n) spots(ph, CHANGES[n][2]); }, calm() ? 0 : 380);
  };
}
/* A thin line round what has just changed. It goes by itself. */
function spots(ph, names) {
  const s = ph.screen.getBoundingClientRect();
  names.flatMap(n => ph.$$(n)).filter(n => n.checkVisibility()).forEach(n => {
    const r = n.getBoundingClientRect(), flat = n.matches('.meta,h5'), pad = n.matches('.cal,.jobc,.tabs,.week,[role=grid]') ? 0 : flat ? 7 : 4, up = flat ? 2 : pad, l = Math.max(3, r.left - s.left - pad), top = r.top - s.top - up; if (r.bottom - s.top > s.height - 84 && !n.matches('.tabs')) return;
    const round = parseFloat(getComputedStyle(n).borderBottomLeftRadius) || 12, e = make(`<i class="changed" style="left:${l}px;top:${top}px;width:${Math.min(s.width - 3, r.right - s.left + pad) - l}px;height:${r.height + 2 * up}px;border-radius:${n.matches('.cal,.week') ? 26 : flat ? 9 : Math.min(r.height / 2 + pad, round + pad)}px"></i>`);
    ph.screen.append(e); enter(e, [{ opacity: 0 }, { opacity: 1 }], 160); ph.later(() => leave(e, [{ opacity: 1 }, { opacity: 0 }], 260), 1500);
  });
}
function newJob(ph, key, add) {
  const kb = ph.kb || keyboard(ph), times = ['08:00', '10:00', '16:00', '18:00']; let at = times[1];
  const pick = () => segs('at', times.map(v => [v, v]), at, t('Start', 'התחלה'));
  const s = sheet(ph, {
    title: t('New job', 'עבודה חדשה'), cancel: t('Cancel', 'ביטול'), done: t('Add', 'הוספה'), focus: '#cjob',
    html: `<p class="lead">${longDay(key)}</p><label class="field"><span>${t('What needs doing?', 'מה צריך לעשות?')}</span><input id="cjob" dir="auto" autocomplete="off" maxlength="32"><em class="err" id="cerr" hidden>${icon('alert')}${t('Write a few words first', 'צריך לכתוב כמה מילים')}</em></label><div class="field"><span>${t('Start', 'התחלה')}</span><div class="jobat">${pick()}</div></div>`,
    onDone: el => {
      const i = $('#cjob', el), v = i.value.trim();
      if (!v) { $('#cerr', el).hidden = false; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'cerr'); i.focus({ preventScroll: true }); return false; }
      add({ n: esc(v), at: [at], where: ['The garden', 'הגינה'], who: ['me'] }); return true;
    },
    onClose: () => kb.hide(),
  });
  const i = $('#cjob', s.el), o = () => ({ type: 'text', ret: t('Done', 'סיום'), onRet: () => i.blur() }); kb.bind(i, o); if (document.activeElement === i) kb.show(i, o());
  i.addEventListener('input', () => { if (i.value.trim()) { $('#cerr', s.el).hidden = true; i.removeAttribute('aria-invalid'); } });
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-seg=at]'); if (!b) return; at = b.dataset.v; const had = b === document.activeElement; $('.jobat', s.el).innerHTML = pick(); if (had) $('.jobat [aria-checked=true]', s.el).focus({ preventScroll: true }); });
  arrows(s.el);
}

/* The panel beside the phone */
const cleanPhone = new Phone($('#cleanPhone'), { slug: 'clean-up', setup: setupClean });
(() => {
  const list = $('#cleanList'), back = $('#cleanBack'), next = $('#cleanNext'), play = $('#cleanPlay'); let run = 0;
  list.innerHTML = CHANGES.slice(1).map(([name], i) => `<li><button data-go="${i + 1}"><i>${icon('check')}</i><span>${name}</span></button></li>`).join('');
  const go = (n, quiet) => {
    n = clamp(n, 0, LAST); cleanPhone.toStep(n, quiet);
    $('#cleanN').textContent = n === 0 ? 'Before' : n === LAST ? `Change ${n} of ${LAST}, the screen after` : `Change ${n} of ${LAST}`; $('#cleanH').textContent = CHANGES[n][0]; $('#cleanP').textContent = CHANGES[n][1];
    back.disabled = n === 0; next.disabled = n === LAST;
    $$('#cleanup [data-go]').forEach(b => { const v = +b.dataset.go; if (b.closest('ol')) { b.classList.toggle('is-in', v <= n); v === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); } else b.setAttribute('aria-pressed', v === n); });
  };
  const halt = () => { run++; play.classList.remove('is-on'); };
  $('#cleanup').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { halt(); go(+b.dataset.go); aim(+b.dataset.go === LAST ? 0 : +b.dataset.go); } });
  /* On a phone the panel stays at the bottom, so the page moves until the changed part is in view */
  const aim = n => {
    const dock = $('.clean-dock'); if (innerWidth > 860 || getComputedStyle(dock).position !== 'sticky') return;
    const r = cleanPhone.el.getBoundingClientRect(), by = n === LAST ? r.bottom - (innerHeight - dock.offsetHeight) + 12 : r.top - 80; if (Math.abs(by) > 8) scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' });
  };
  back.onclick = () => { halt(); go(cleanPhone.clean.step - 1); aim(cleanPhone.clean.step); if (back.disabled) next.focus({ preventScroll: true }); }; next.onclick = () => { halt(); go(cleanPhone.clean.step + 1); aim(cleanPhone.clean.step); if (next.disabled) back.focus({ preventScroll: true }); };
  cleanPhone.screen.addEventListener('pointerdown', e => { if (e.isTrusted) halt(); }, true);
  play.onclick = async () => {
    halt(); const me = run; play.classList.add('is-on'); cleanPhone.day = undefined; cleanPhone.clean = null; cleanPhone.render(); go(0); await face(cleanPhone); await wait(900);
    for (let n = 1; n <= LAST && me === run; n++) { go(n); aim(n); await wait(2600); }
    if (me !== run) return; aim(0); await wait(500); await cleanPhone.finger.play(async f => { await f.tap('.week-fold'); await f.rest(1200); await f.tap('.week-fold'); await f.rest(500); }); if (me === run) halt();
  };
  go(0);
})();
