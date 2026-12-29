/* The four places of the small garden app: beds, jobs, sky and harvest */
const gardenPages = () => {
  const item = (pic, a, b) => `<li><div class="row">${pic}<span class="row-m"><b>${a}</b><small>${b}</small></span></div></li>`;
  return {
    beds: () => ['kale', 'basil', 'courgette', 'peas', 'leek', 'mint', 'beans', 'lettuce', 'kale', 'peas'].map((id, i) => item(plant(id), bed(i + 1), nm(id))).join(''),
    jobs: () => [['drop', t('Water bed 3', 'להשקות את ערוגה 3'), t('Today', 'היום')], ['edit', t('Label the leeks', 'לסמן את הכרישות'), t('Today', 'היום')], ['frost', t('Cover the mint', 'לכסות את הנענע'), t('Tomorrow', 'מחר')]].map(j => item(`<span class="pic pic-i">${icon(j[0])}</span>`, j[1], j[2])).join(''),
    weather: () => [['sun', t('Monday', 'יום שני'), 19, 8], ['cloud', t('Tuesday', 'יום שלישי'), 16, 7], ['drop', t('Wednesday', 'יום רביעי'), 13, 6], ['frost', t('Thursday', 'יום חמישי'), 9, 1], ['cloud', t('Friday', 'יום שישי'), 14, 5], ['sun', t('Saturday', 'שבת'), 18, 7]].map(d => item(`<span class="pic pic-i">${icon(d[0])}</span>`, d[1], t(`${d[2]}° by day, ${d[3]}° by night`, `${d[2]}° ביום, ${d[3]}° בלילה`))).join(''),
    log: () => [['peas', 620], ['lettuce', 340], ['basil', 85], ['courgette', 955], ['mint', 40], ['leek', 780]].map(l => item(plant(l[0]), nm(l[0]), `${l[1]} ${t('g', 'גרם')}`)).join(''),
  };
};

/* The eight patterns that carry a real app. */
define({
  slug: 'tab-bar', group: 'core', name: 'Tab bar', ios: 'Tab bar', android: 'Navigation bar',
  use: 'Three to five places of equal weight that people visit often. Labels stay on.',
  avoid: 'Actions. A plus in the middle is not a place, so it belongs in the toolbar or a floating button.',
  hint: { ios: 'Change tabs, scroll, then press the active tab', android: 'Change tabs, scroll, then press the active tab' },
  setup(ph) {
    const st = { tab: 'beds', y: {}, fresh: true }, pages = gardenPages();
    const all = () => [{ id: 'beds', icon: 'plot', label: t('Beds', 'ערוגות') }, { id: 'jobs', icon: 'timer', label: t('Jobs', 'משימות'), badge: st.fresh ? 3 : 0 }, { id: 'weather', icon: 'cloud', label: t('Sky', 'מזג אוויר') }, { id: 'log', icon: 'basket', label: t('Harvest', 'יבול') }];
    ph.view.classList.add('has-tabs'); ph.view.innerHTML = `<section class="stage-s"></section>${tabBar(all(), st.tab)}`; const box = ph.$('.stage-s');
    const paint = () => { box.innerHTML = nav({ title: all().find(a => a.id === st.tab).label }) + `<div class="body"><ul class="list">${pages[st.tab]()}</ul></div>`; const b = $('.body', box); b.scrollTop = st.y[st.tab] || 0; b.addEventListener('scroll', () => { st.y[st.tab] = b.scrollTop; }, { passive: true }); };
    paint();
    const place = tabs(ph, (id, same) => {
      if (same) return $('.body', box).scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
      st.tab = id; if (id === 'jobs' && st.fresh) { st.fresh = false; const e = ph.$('.tabs em'); if (e) leave(e, [{ transform: 'none' }, { transform: 'scale(0)' }], 160); }
      paint(); enter($('.body', box), [{ opacity: 0 }, { opacity: 1 }], 150); say($('.nav-t', box).textContent);
    }); ph.replace = () => place(true);
  },
  async show(f) { await f.tap('[data-tab=jobs]'); await f.rest(600); await f.tap('[data-tab=log]'); await f.rest(600); await f.tap('[data-tab=beds]'); await f.rest(300); f.ph.$('.body').scrollTo({ top: 200, behavior: calm() ? 'auto' : 'smooth' }); await f.rest(800); await f.tap('[data-tab=beds]'); },
  end: ph => ph.$('[data-tab=beds]').hasAttribute('aria-current') && !ph.$('.tabs em'),
});

define({
  slug: 'bottom-sheet', group: 'core', name: 'Bottom sheet', ios: 'Sheet with detents, medium and large', android: 'Modal bottom sheet',
  use: 'A short side task or the details of one thing, while the screen behind stays in place.',
  avoid: 'Long flows, or a sheet on top of a sheet. Close the first before the next one opens.',
  hint: { ios: 'Press a bed, then drag the grabber up and down', android: 'Press a bed, then drag the handle up and down' },
  setup(ph) {
    const info = [['kale', 6, 2], ['basil', 9, 0], ['courgette', 4, 0], ['peas', 12, 1], ['leek', 20, 3]];
    ph.view.innerHTML = nav({ title: t('Garden plan', 'תוכנית הגינה') }) + `<div class="body body-map"><div class="mapwrap">${plan()}${BEDS.map((b, i) => `<button class="spot" data-bed="${i}" style="left:${(b[0] / 320) * 100}%;top:${(b[1] / 300) * 100}%;width:${(b[2] / 320) * 100}%;height:${(b[3] / 300) * 100}%" aria-label="${bed(i + 1)}, ${nm(info[i][0])}"><span>${i + 1}</span></button>`).join('')}</div><p class="tip">${t('Press a bed to see what grows there.', 'לחיצה על ערוגה מראה מה גדל בה.')}</p><ul class="list sheetrow">${[2, 1].map(i => `<li><button class="row" data-bed="${i}">${plant(info[i][0])}<span class="row-m"><b>${bed(i + 1)}</b><small>${dueText(info[i][2])}</small></span></button></li>`).join('')}</ul></div>`;
    ph.view.addEventListener('click', e => {
      const b = e.target.closest('[data-bed]'); if (!b) return; const i = +b.dataset.bed, [id, n, d] = info[i]; ph.$$('.bed').forEach((g, j) => g.classList.toggle('is-on', j === i));
      ph.sheet = sheet(ph, { title: bed(i + 1), stops: [.52, 1], html: `<div class="sheet-top">${plant(id, 'pic-l')}<span class="row-m"><b>${nm(id)}</b><small>${dueText(d)}</small></span></div>${btn('no', t('Mark as watered', 'סימון שהושקה'), 'btn-main btn-wide', 'drop')}<dl class="facts"><div><dt>${t('Plants', 'שתילים')}</dt><dd>${n}</dd></div><div><dt>${t('Watering', 'השקיה')}</dt><dd>${everyText(i + 1)}</dd></div><div><dt>${t('Light', 'אור')}</dt><dd>${t('Sun until 3 pm', 'שמש עד 15:00')}</dd></div><div><dt>${t('Soil', 'אדמה')}</dt><dd>${t('Compost added in March', 'קומפוסט נוסף במרץ')}</dd></div></dl>`, focus: '.grab', onClose: () => ph.$$('.bed').forEach(g => g.classList.remove('is-on')) });
    });
  },
  async show(f) { await f.tap('[data-bed="2"]'); await f.rest(900); await f.drag('.grab', 0, -230, 620); await f.rest(800); await f.drag('.grab', 0, 560, 620); },
  end: ph => !!ph.sheet && ph.sheet.gone,
});

define({
  slug: 'pull-to-refresh', group: 'core', name: 'Pull to refresh', ios: 'Refresh control', android: 'Pull to refresh',
  use: 'A list with new items on top, for people who want the latest now.',
  avoid: 'As the only way to get new data. Screens refresh by themselves, and a button does it too.',
  hint: { ios: 'Pull the list down, or press the round arrow', android: 'Pull the list down, or press the round arrow' },
  setup(ph) {
    const news = [['drop', t('Rain gauge: 4 mm', 'מד גשם: 4 מ"מ'), t('Just now', 'עכשיו')], ['frost', t('Night will be 2°', 'בלילה צפויות 2°'), t('Just now', 'עכשיו')], ['sprout', t('Leeks came up', 'הכרישות נבטו'), t('Just now', 'עכשיו')]]; let n = 0, busy = false;
    const item = (a, cls = '') => `<li class="${cls}"><div class="row"><span class="pic pic-i">${icon(a[0])}</span><span class="row-m"><b>${a[1]}</b><small>${a[2]}</small></span></div></li>`;
    ph.view.innerHTML = nav({ title: t('Garden log', 'יומן הגינה'), tools: tool('again', 'refresh', t('Refresh', 'רענון')) }) + `<div class="body body-pull"><div class="puller" aria-hidden="true">${ios() ? `<span class="spokes">${Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>` : `<span class="disc"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" pathLength="100"/></svg></span>`}</div><div class="pulled"><p class="when">${t('Updated 10:20', 'עודכן ב־10:20')}</p><ul class="list">${[['truck', t('Compost arrived', 'הקומפוסט הגיע'), t('Today, 09:05', 'היום, 09:05')], ['edit', t('Bed 2 weeded', 'ערוגה 2 נוכשה'), t('Yesterday', 'אתמול')], ['basket', t('620 g of peas', '620 גרם אפונה'), t('Yesterday', 'אתמול')], ['drop', t('Bed 3 watered', 'ערוגה 3 הושקתה'), t('Sunday', 'יום ראשון')], ['sprout', t('Peas came up', 'האפונה נבטה'), t('Saturday', 'שבת')], ['edit', t('Beds 1 and 2 labelled', 'ערוגות 1 ו־2 סומנו'), t('Friday', 'יום שישי')]].map(a => item(a)).join('')}</ul></div></div>`;
    const body = ph.$('.body'), inner = ph.$('.pulled'), top = ph.$('.puller'), LINE = 64; let from = 0, ready = false;
    const y = new Spring(0, v => { if (ios()) inner.style.transform = v ? `translateY(${v}px)` : ''; else top.style.transform = `translateY(${Math.min(v, 100) - 46}px)`; const p = clamp(v / LINE, 0, 1); top.style.setProperty('--p', p); top.style.opacity = v > 2 ? clamp(p * 1.4, 0, 1) : 0; }, { k: 320, c: 34 });
    const load = () => {
      if (busy) return; busy = true; top.classList.add('is-busy'); y.to(ios() ? 54 : 66); ph.$('.when').textContent = t('Checking the garden', 'בודקים מה חדש'); say(ph.$('.when').textContent); const b = ph.$('[data-do=again]'); b.setAttribute('aria-disabled', 'true');
      ph.later(() => { busy = false; b.removeAttribute('aria-disabled'); top.classList.remove('is-busy'); y.to(0); buzz(ph, 'tick'); ph.$('.when').textContent = t('Updated 10:24', 'עודכן ב־10:24'); const a = news[n++]; if (a) { const li = make(item(a, 'is-new')); ph.$('.list').prepend(li); expand(li); say(t(`1 new: ${a[1]}`, `חדש: ${a[1]}`)); } else say(t('Nothing new', 'אין חדש')); }, 1500);
    };
    act(ph.view, { again: load });
    drag(body, {
      axis: 'y', can: d => d > 0 && body.scrollTop <= 0 && !busy,
      begin: () => { from = y.x; y.stop(); ready = false; }, move: d => { const v = Math.max(0, from + rubber(Math.max(0, d), 190)); y.set(v); if (v > LINE !== ready) { ready = v > LINE; if (ready) buzz(ph, 'tick'); top.classList.toggle('is-ready', ready); } },
      end: (d, v, off) => { top.classList.remove('is-ready'); if (!off && ready) load(); else y.to(0, { v: v * .3 }); },
    });
    /* A downward pull at the top belongs to the list. Any other movement is left to the page. */
    let sx = 0, sy = 0, own = null;
    body.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; own = null; }, { passive: true });
    body.addEventListener('touchmove', e => { const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy; if (own === null && Math.hypot(dx, dy) > 3) own = dy > 0 && dy > Math.abs(dx) && body.scrollTop <= 0 && !busy; if (own && e.cancelable) e.preventDefault(); }, { passive: false });
  },
  async show(f) { await f.drag('.list li:first-child', 0, 210, 800); await f.rest(2400); },
  end: ph => !!ph.$('.is-new'),
});

define({
  slug: 'undo-snackbar', group: 'core', name: 'Undo snackbar', ios: 'No system part. A small banner with Undo', android: 'Snackbar',
  use: 'Right after something that can be put back, such as archive, delete or move.',
  avoid: 'Errors people must act on, two messages at once, or the only trace of what happened.',
  hint: { ios: 'Press a box to finish a job, then press Undo', android: 'Press a box to finish a job, then press Undo' },
  setup(ph) {
    let jobs = [[1, t('Tie up the peas', 'לקשור את האפונה'), 4], [2, t('Cut the mint back', 'לגזום את הנענע'), 1], [3, t('Pick the courgettes', 'לקטוף את הקישואים'), 3], [4, t('Sow winter leeks', 'לזרוע כרישה לחורף'), 5], [5, t('Mend the net', 'לתקן את הרשת'), 4], [6, t('Weed the basil', 'לנכש סביב הבזיליקום'), 2]], gone = [];
    ph.view.innerHTML = nav({ title: t('Jobs', 'משימות') }) + `<div class="body"><ul class="list"></ul><button class="done-link" data-do="show" aria-expanded="false"></button><ul class="list list-done" hidden></ul></div>`;
    const ul = ph.$('.list'), dn = ph.$('.list-done'), link = ph.$('.done-link'); let openIt = false;
    const li = j => make(`<li data-j="${j[0]}"><button class="row" data-job="${j[0]}" aria-label="${t('Finish', 'סיום')}: ${j[1]}"><span class="tick">${icon('check')}</span><span class="row-m"><b>${j[1]}</b><small>${bed(j[2])}</small></span></button></li>`);
    const foot = () => { link.innerHTML = `<span>${gone.length ? t(`Done today: ${gone.length}`, `בוצעו היום: ${gone.length}`) : t('Nothing done yet today', 'עוד לא בוצע דבר היום')}</span>${gone.length ? icon('next', openIt ? 'i-down' : 'i-turn') : ''}`; link.disabled = !gone.length; if (!gone.length) openIt = false; link.setAttribute('aria-expanded', openIt); dn.hidden = !openIt; dn.innerHTML = gone.map(j => `<li><button class="row is-off" data-back="${j[0]}" aria-label="${t('Bring back', 'החזרה')}: ${j[1]}"><span class="tick is-in">${icon('check')}</span><span class="row-m"><b>${j[1]}</b><small>${t('Press to bring back', 'לחיצה מחזירה')}</small></span></button></li>`).join(''); };
    const back = j => { if (!gone.includes(j)) return; gone = gone.filter(g => g !== j); jobs.push(j); jobs.sort((a, b) => a[0] - b[0]); const n = li(j), next = jobs[jobs.indexOf(j) + 1]; const at = next && $(`[data-j="${next[0]}"]:not(.is-going)`, ul); at ? at.before(n) : ul.append(n); expand(n); foot(); say(t('Brought back', 'הוחזר')); return n; };
    jobs.forEach(j => ul.append(li(j))); foot();
    ph.view.addEventListener('click', e => {
      const b = e.target.closest('[data-job]'), r = e.target.closest('[data-back]');
      if (r) { const n = back(gone.find(g => g[0] === +r.dataset.back)); if (ph.toast) ph.toast.shut(); $('button', n).focus({ preventScroll: true }); return; }
      if (!b || b.disabled) return; const j = jobs.find(x => x[0] === +b.dataset.job), row = b.closest('li'); if (!j) return; const had = b === document.activeElement; const after = row.nextElementSibling || row.previousElementSibling;
      jobs = jobs.filter(x => x !== j); gone.unshift(j); $('.tick', b).classList.add('is-in'); row.classList.add('is-going'); buzz(ph, 'tick');
      const T = toast(ph, { text: t('Job done', 'המשימה בוצעה'), label: t('Undo', 'ביטול'), fn: () => back(j) }); foot(); if (had && !e.detail) $('button', T.el).focus({ preventScroll: true }); ph.later(() => collapse(row), calm() ? 60 : 260);
    });
    act(ph.view, { show: () => { openIt = !openIt; foot(); } });
  },
  async show(f) { await f.tap('[data-job="2"]'); await f.rest(1500); await f.tap('.toast button'); },
  end: ph => ph.$$('[data-job]').length === 6,
});

define({
  slug: 'one-time-code', group: 'core', name: 'One time code', ios: 'Code from Messages, offered above the keyboard', android: 'SMS code autofill',
  use: 'Proving that a phone number or address belongs to the person.',
  avoid: 'Six separate fields. Paste and autofill break. Draw the boxes over one real field.',
  hint: { ios: 'Press Send code, then take the code above the keys', android: 'Press Send code, then take the code above the keys' },
  setup(ph) {
    const CODE = '482913'; let ok = false, sent = false;
    ph.view.innerHTML = nav({ title: t('Your number', 'המספר שלך'), small: true }) + `<div class="body"><div class="cover">${PHOTOS[2]}</div><div class="intro"><h4>${t('Share the garden', 'שיתוף הגינה')}</h4><p>${t('We send a code to', 'נשלח קוד אל')} <bdi dir="ltr">055 010 0142</bdi></p></div>${btn('send', t('Send code', 'שליחת קוד'), 'btn-main btn-wide', 'chat')}<div class="codebox" hidden><label for="otp">${t('Code from the message', 'הקוד מההודעה')}</label><div class="otp" dir="ltr"><input id="otp" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" aria-describedby="otpe"><span class="cells" aria-hidden="true">${'<i></i>'.repeat(6)}</span></div><p class="err" id="otpe" role="status"></p><button class="txt" data-do="again">${t('Send again', 'שליחה חוזרת')}</button></div><div class="okbox" hidden>${ring()}<h4 tabindex="-1">${t('Number confirmed', 'המספר אומת')}</h4><p>${t('You can invite people now.', 'אפשר להזמין אנשים.')}</p></div></div>`;
    const box = ph.$('.codebox'), i = ph.$('#otp'), cells = ph.$$('.cells i'), err = ph.$('#otpe'); const kb = keyboard(ph);
    const paint = () => { cells.forEach((c, n) => { const v = i.value[n] || ''; if (c.textContent !== v) { c.textContent = v; if (v) enter(c, [{ transform: 'scale(.8)' }, { transform: 'none' }], 160); } c.classList.toggle('is-at', document.activeElement === i && n === Math.min(i.value.length, 5) && i.value.length < 6); }); };
    const hint = () => (sent && i.value.length < 6 ? `<button class="fill" data-fill><small>${t('From Messages', 'מתוך ההודעות')}</small><b dir="ltr">482 913</b></button>` : '');
    const opts = () => ({ type: 'code', ret: '', hint: hint() });
    kb.bind(i, opts);
    const check = () => {
      if (i.value.length < 6 || ok) return;
      if (i.value !== CODE) { err.innerHTML = icon('alert') + t('That code does not match. Check the message.', 'הקוד לא תואם. כדאי לבדוק את ההודעה.'); i.setAttribute('aria-invalid', 'true'); buzz(ph, 'bad'); if (!calm()) $('.otp', box).animate([0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340 }); i.select(); return; }
      ok = true; buzz(ph, 'good'); const good = ph.$('.okbox'); ph.later(() => { i.blur(); kb.hide(); box.hidden = true; ph.$('.intro').hidden = true; good.hidden = false; const r = $('.ring', good); r.classList.add('is-full'); setRing(r, 1); $('h4', good).focus({ preventScroll: true }); say(t('Number confirmed', 'המספר אומת')); }, 420);
    };
    i.addEventListener('input', () => { const v = i.value.replace(/\D/g, '').slice(0, 6); if (v !== i.value) i.value = v; if (v.length < 6) { err.textContent = ''; i.removeAttribute('aria-invalid'); } paint(); check(); });
    ['focus', 'blur', 'keyup', 'click'].forEach(n => i.addEventListener(n, paint));
    i.addEventListener('focus', () => { for (const ms of [40, 200, 450]) ph.later(() => { if (document.activeElement === i) reveal(i.closest('.otp')); }, ms); });
    kb.box.addEventListener('click', e => { if (e.target.closest('[data-fill]')) { i.value = CODE; i.dispatchEvent(new Event('input')); } });
    const message = () => { sent = false; ph.later(() => { sent = true; if (document.activeElement === i) kb.show(i, opts()); const n = make(`<div class="note"><span class="live-i">${icon('chat')}</span><span class="row-m"><b>${t('Messages', 'הודעות')}</b><small>${t('Your Furrow code is', 'הקוד שלך בתלם הוא')} <bdi dir="ltr">482913</bdi></small></span></div>`); ph.layer.append(n); buzz(ph, 'tap'); say(t('A message arrived with the code 482913', 'הגיעה הודעה עם הקוד 482913')); enter(n, [{ transform: 'translateY(-90px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 340); ph.later(() => leave(n, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90px)', opacity: 0 }], 220), 3600); }, 900); };
    act(ph.view, { send: b => { b.hidden = true; ph.$('.cover').hidden = true; box.hidden = false; i.focus({ preventScroll: true }); if (document.activeElement !== i) kb.show(i, opts()); message(); }, again: () => { i.value = ''; err.textContent = ''; i.removeAttribute('aria-invalid'); paint(); i.focus({ preventScroll: true }); message(); } });
  },
  async show(f) { await f.tap('[data-do=send]'); await f.rest(2300); await f.tap('[data-fill]'); await f.rest(900); },
  end: ph => !ph.$('.okbox').hidden,
});

define({
  slug: 'keyboard-form', group: 'core', name: 'Form with the keyboard', ios: 'Keyboard avoidance, with a toolbar over number pads', android: 'Window insets for the keyboard (IME)',
  use: 'Every screen with a text field. The field and the main button stay above the keys.',
  avoid: 'A keyboard where a picker, a stepper or a good default would do.',
  hint: { ios: 'Press a field and type, then use the return key', android: 'Press a field and type, then use the return key' },
  setup(ph) {
    ph.view.innerHTML = nav({ title: t('Log a harvest', 'רישום יבול'), small: true }) + `<div class="body"><label class="field"><span>${t('Plant', 'צמח')}</span><input id="kf1" dir="auto" autocomplete="off" maxlength="24" enterkeyhint="next" aria-describedby="kf1e"></label><p class="err" id="kf1e" hidden>${icon('alert')}${t('Which plant was it?', 'איזה צמח זה היה?')}</p><label class="field"><span>${t('Weight in grams', 'משקל בגרמים')}</span><input id="kf2" dir="ltr" autocomplete="off" maxlength="5" enterkeyhint="next" aria-describedby="kf2e"></label><p class="err" id="kf2e" hidden>${icon('alert')}${t('Type the weight as a number', 'צריך להקליד משקל במספרים')}</p><label class="field"><span>${t('Note, optional', 'הערה, לא חובה')}</span><input id="kf3" dir="auto" autocomplete="off" maxlength="40" enterkeyhint="done"></label></div><footer class="dock">${btn('save', t('Save harvest', 'שמירת היבול'), 'btn-main btn-wide')}</footer>`;
    const f = ['#kf1', '#kf2', '#kf3'].map(ph.$.bind(ph)), kb = keyboard(ph), to = n => { f[n].focus({ preventScroll: true }); };
    const next = t('Next', 'הבא'), done = t('Done', 'סיום');
    kb.bind(f[0], () => ({ type: 'text', ret: next, onRet: () => to(1) })); kb.bind(f[1], () => ({ type: 'num', ret: next, onRet: () => to(2) })); kb.bind(f[2], () => ({ type: 'text', ret: done, onRet: () => f[2].blur() }));
    f.forEach(i => { i.addEventListener('focus', () => { for (const ms of [40, 180, 420]) ph.later(() => { if (document.activeElement === i) reveal(i.closest('.field')); }, ms); }); i.addEventListener('input', () => { if (good(i)) flag(i, false); }); });
    const good = i => (i === f[0] ? !!i.value.trim() : i === f[1] ? /^\d+([.,]\d+)?$/.test(i.value.trim()) && parseFloat(i.value) > 0 : true);
    const flag = (i, bad) => { const e = ph.$(`#${i.id}e`); if (e) e.hidden = !bad; bad ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); };
    act(ph.view, { save: () => {
      const bad = f.filter(i => { const b = !good(i); flag(i, b); return b; }); if (bad.length) { buzz(ph, 'bad'); bad[0].focus({ preventScroll: true }); return; }
      const line = t(`${esc(f[0].value)}, ${f[1].value} g saved`, `נשמר: ${esc(f[0].value)}, ${f[1].value} גרם`); f.forEach(i => { i.value = ''; i.blur(); }); kb.hide(); ph.saved = true; buzz(ph, 'good'); ph.$('.nav-t').focus({ preventScroll: true }); toast(ph, { text: line, ms: 3600 });
    } });
    ph.saved = false;
  },
  async show(f) { const type = async s => { for (const c of s) { await f.tap(`.k[data-k="${c}"]`); } }; const he = rtl(); await f.tap('#kf1'); await f.rest(400); await type(he ? 'פול' : 'Beans'); await f.tap('.k-ret'); await f.rest(300); await type('480'); await f.rest(200); await f.tap('[data-do=save]'); },
  end: ph => ph.saved,
});

define({
  slug: 'permission-ask', group: 'core', name: 'Permission in context', ios: 'Permission alert with a purpose text', android: 'Runtime permission dialog',
  use: 'At the moment a feature needs it, started by a control the person pressed.',
  avoid: 'At launch, or a copy of the system question made by you. After a no, explain and point to Settings.',
  hint: { ios: 'Turn on Frost alerts and try both answers', android: 'Turn on Frost alerts and try both answers' },
  setup(ph) {
    let on = false, said = null; const tag = t('Drawn example', 'דוגמה מצוירת');
    const paint = () => {
      ph.view.innerHTML = nav({ title: t('Alerts', 'התראות') }) + `<div class="body"><ul class="list"><li>${switchRow('frost', t('Frost alerts', 'התראות קרה'), t('A message the evening before a cold night', 'הודעה בערב שלפני לילה קר'), on)}</li></ul>${said === false ? `<div class="why" role="status">${icon('belloff')}<div><b>${t('Notifications are off', 'ההתראות כבויות')}</b><p>${t('Frost still shows on the Today screen. To get a message too, turn notifications on in Settings.', 'קרה עדיין מופיעה במסך היום. כדי לקבל גם הודעה צריך להפעיל התראות בהגדרות.')}</p>${btn('settings', t('Open Settings', 'פתיחת ההגדרות'), 'btn-soft', 'gear')}</div></div>` : on ? `<div class="why is-ok" role="status">${icon('check')}<div><b>${t('You will hear about frost', 'תגיע הודעה לפני קרה')}</b><p>${t('Next cold night: Thursday, 1°', 'הלילה הקר הבא: יום חמישי, 1°')}</p></div></div>` : ''}<h5>${t('Lowest at night', 'המינימום בלילה')}</h5><ul class="list nights">${[[t('Tuesday', 'יום שלישי'), 7], [t('Wednesday', 'יום רביעי'), 6], [t('Thursday', 'יום חמישי'), 1], [t('Friday', 'יום שישי'), 5]].map(d => `<li><div class="row row-tall"><span class="row-m">${d[0]}</span><span class="row-v ${d[1] < 3 ? 'is-cold' : ''}">${d[1] < 3 ? t('frost, ', 'קרה, ') : ''}<bdi dir="ltr">${d[1]}°</bdi></span></div></li>`).join('')}</ul></div>`;
    };
    paint(); const at = k => { const n = ph.$(`[data-do=${k}]`); if (n) n.focus({ preventScroll: true }); };
    const answer = yes => { said = yes; on = yes; paint(); at('frost'); buzz(ph, yes ? 'good' : 'tap'); };
    const settings = () => {
      let val = false; const page = make(`<div class="over over-page"><div class="view">${nav({ title: t('Settings', 'הגדרות'), back: t('Alerts', 'התראות') })}<div class="body"><em class="tagline">${tag}</em><ul class="list"><li>${switchRow('allow', t('Allow notifications', 'לאפשר התראות'), 'Furrow', val)}</li></ul></div></div></div>`);
      if (rtl()) $('small', page).textContent = 'תלם';
      const me = open(ph, page, { esc: () => back(), label: t('Settings', 'הגדרות'), focus: '[data-do=allow]' }); const x = new Spring(1, v => { page.style.transform = `translateX(${v * 100 * side()}%)`; }, { k: 300, c: 33 }); if (calm()) { x.set(0); enter(page, []); } else x.to(0);
      const back = () => { if (me.closed) return; if (val) { said = true; on = true; } me.leave(); paint(); at('frost'); x.to(1, { done: () => page.remove() }); };
      act(page, { back, allow: b => { val = !val; b.setAttribute('aria-checked', val); buzz(ph, 'tick'); } });
    };
    act(ph.view, { settings, frost: () => {
      if (on) { on = false; paint(); at('frost'); return; } if (said === true) { on = true; paint(); at('frost'); return; } if (said === false) { at('settings'); buzz(ph, 'bad'); return; }
      alertBox(ph, { tag, title: ios() ? t('“Furrow” would like to send you notifications', 'האפליקציה ״תלם״ מבקשת לשלוח לך התראות') : t('Allow Furrow to send you notifications?', 'לאפשר לאפליקציה תלם לשלוח לך התראות?'), text: ios() ? t('One message on the evening before frost.', 'הודעה אחת בערב שלפני קרה.') : '', buttons: ios() ? [{ label: t('Don’t allow', 'לא לאפשר'), fn: () => answer(false) }, { label: t('Allow', 'לאפשר'), fn: () => answer(true) }] : [{ label: t('Allow', 'לאפשר'), fn: () => answer(true) }, { label: t('Don’t allow', 'לא לאפשר'), fn: () => answer(false) }] });
    } });
  },
  async show(f) { await f.tap('[data-do=frost]'); await f.rest(1300); await f.tap(ios() ? '.alert [data-i="0"]' : '.alert [data-i="1"]'); await f.rest(1300); await f.tap('[data-do=settings]'); await f.rest(700); await f.tap('[data-do=allow]'); await f.rest(400); await f.tap('.over-page [data-do=back]'); },
  end: ph => ph.$('[data-do=frost]').getAttribute('aria-checked') === 'true',
});

define({
  slug: 'loading-empty-error-offline', group: 'core', name: 'Loading, empty, error, offline', ios: 'Placeholder views, content unavailable view', android: 'Placeholder, empty state, inline error',
  use: 'Every screen that loads something. Offline is a normal state on a phone, not an error.',
  avoid: 'A spinner on a blank screen, or a message that only says something went wrong.',
  hint: { ios: 'Press the four states, then act inside each one', android: 'Press the four states, then act inside each one' },
  setup(ph) {
    let mode = 'load', timer = 0; ph.queued = false;
    const names = () => [['load', t('Loading', 'טעינה')], ['empty', t('Empty', 'ריק')], ['error', t('Error', 'שגיאה')], ['off', t('Offline', 'לא מקוון')]];
    const data = [['basil', t('Bed 2, 9 plants', 'ערוגה 2, 9 שתילים')], ['peas', t('Bed 4, 12 plants', 'ערוגה 4, 12 שתילים')], ['kale', t('Bed 1, 6 plants', 'ערוגה 1, 6 שתילים')], ['leek', t('Bed 5, 20 plants', 'ערוגה 5, 20 שתילים')], ['mint', t('Bed 1, 3 plants', 'ערוגה 1, 3 שתילים')]];
    const rowsOf = d => d.map(p => `<li><div class="row">${plant(p[0])}<span class="row-m"><b>${nm(p[0])}</b><small>${p[1]}</small></span></div></li>`).join('');
    const bones = Array.from({ length: 5 }, (_, i) => `<li><div class="row bone"><span class="pic"></span><span class="row-m"><b style="width:${[52, 68, 44, 60, 38][i]}%"></b><small style="width:${[76, 60, 70, 66, 74][i]}%"></small></span></div></li>`).join('');
    ph.view.innerHTML = nav({ title: t('Plants', 'צמחים') }) + `<div class="body"><div class="modes"></div><div class="state" aria-live="polite"></div></div>`; const box = ph.$('.state');
    const seg = () => { ph.$('.modes').innerHTML = segs('mode', names(), mode, t('State', 'מצב')); };
    const put = (html, soft = true) => { box.innerHTML = html; if (soft) enter(box, [{ opacity: 0 }, { opacity: 1 }], 200); };
    const load = then => { ph.drop(timer); put(`<p class="when">${t('Fetching your plants', 'מביאים את הצמחים')}</p><ul class="list" aria-hidden="true">${bones}</ul>`); timer = ph.later(() => (then ? then() : put(`<p class="when">${t('Updated 10:24', 'עודכן ב־10:24')}</p><ul class="list">${rowsOf(data)}</ul>`)), 1700); };
    const go = m => {
      mode = m; ph.drop(timer); seg(); if (m === 'load') return load();
      if (m === 'empty') return put(`<div class="blank">${icon('sprout')}<h5>${t('No plants yet', 'עוד אין צמחים')}</h5><p>${t('Add the first one and see when to water it.', 'אפשר להוסיף את הראשון ולראות מתי להשקות.')}</p>${btn('add', t('Add a plant', 'הוספת צמח'), 'btn-main', 'plus')}</div>`);
      if (m === 'error') return put(`<div class="blank">${icon('alert')}<h5>${t('The plants did not load', 'הצמחים לא נטענו')}</h5><p>${t('The server did not answer. Your notes are safe on this phone.', 'השרת לא ענה. הפתקים שמורים בטלפון.')}</p>${btn('retry', t('Try again', 'ניסיון נוסף'), 'btn-main', 'refresh')}</div>`);
      put(`<p class="offline">${icon('cloudoff')}<span><b>${t('Offline', 'אין חיבור')}</b> ${t('Saved at 09:40', 'נשמר ב־09:40')}</span></p><ul class="list">${rowsOf(data.slice(0, 4))}</ul>${btn('queue', ph.queued ? t('Waiting to send', 'ממתין לשליחה') : t('Mark all as watered', 'סימון שהכול הושקה'), 'btn-soft btn-wide', ph.queued ? 'timer' : 'drop')}`);
    };
    ph.view.addEventListener('click', e => { const b = e.target.closest('[data-seg=mode]'); if (b) { const had = b === document.activeElement; go(b.dataset.v); if (had) $('[aria-checked=true]', ph.view).focus({ preventScroll: true }); } });
    const keep = () => ph.$('.modes [aria-checked=true]').focus({ preventScroll: true });
    act(ph.view, { retry: () => { keep(); load(); }, add: () => { keep(); put(`<p class="when">${t('1 plant', 'צמח אחד')}</p><ul class="list">${rowsOf(data.slice(0, 1))}</ul>`); buzz(ph, 'good'); }, queue: () => { ph.queued = !ph.queued; go('off'); $('[data-do=queue]', box).focus({ preventScroll: true }); say(ph.queued ? t('Saved here, sent when you are online', 'נשמר כאן ויישלח כשיהיה חיבור') : t('Taken back', 'בוטל')); } });
    arrows(ph.view); seg(); put(`<p class="when">${t('Updated 10:24', 'עודכן ב־10:24')}</p><ul class="list">${rowsOf(data)}</ul>`, false);
  },
  async show(f) { await f.tap('[data-v=load]'); await f.rest(2300); await f.tap('[data-v=empty]'); await f.rest(1300); await f.tap('[data-v=error]'); await f.rest(1300); await f.tap('[data-v=off]'); await f.rest(900); await f.tap('[data-do=queue]'); },
  end: ph => ph.queued && ph.$('[data-v=off]').getAttribute('aria-checked') === 'true',
});
