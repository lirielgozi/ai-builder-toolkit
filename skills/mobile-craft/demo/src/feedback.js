/* The nine feedback patterns. */
const DEFS = [];
const define = d => DEFS.push(d);
const ring = (id = '') => `<svg class="ring ${id}" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="ring-v" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="0 200"/><path d="m11.5 18.5 4.5 4.5 9-10"/></svg>`;
const setRing = (el, u) => { const v = $('.ring-v', el); if (v) v.setAttribute('stroke-dasharray', `${u * 100} 200`); };

/* A steady run from 0 to 1 that stops when the screen is drawn again */
function runFor(ph, ms, step, done) {
  const view = ph.view, t0 = performance.now();
  const tick = now => { if (ph.view !== view) return; const u = clamp((now - t0) / ms, 0, 1); step(u); if (u < 1) requestAnimationFrame(tick); else done(); };
  requestAnimationFrame(tick);
}

/* The black pill at the top. Its size is animated on purpose: it is one small object and its content does not reflow. */
function island(ph) {
  const el = ph.isle, inn = ph.$('.isle-in'); let on = 'rest';
  const draw = () => { if (!w || !h) return; el.style.width = w.x + 'px'; el.style.height = h.x + 'px'; el.style.borderRadius = Math.min(h.x / 2, 34) + 'px'; };
  let w, h; w = new Spring(94, draw, { k: 300, c: 24 }); h = new Spring(28, draw, { k: 300, c: 25 }); draw();
  return {
    get mode() { return on; },
    to(mode, W, H, html) {
      on = mode; const shrink = W < w.goal; w.to(W, shrink ? { c: 34 } : {}); h.to(H, shrink ? { c: 34 } : {}); el.classList.toggle('is-wide', W > 190);
      if (html !== undefined) { inn.innerHTML = html; if (html) enter(inn, [{ opacity: 0, filter: 'blur(5px)', transform: 'scale(.9)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], 300); }
    },
  };
}

define({
  slug: 'dynamic-island', group: 'feedback', name: 'Dynamic Island', ios: 'Dynamic Island, part of a Live Activity', android: 'Nearest: the status bar chip of a Live Update',
  use: 'Something the person started keeps running while they do other things, such as a timer or a ride.',
  avoid: 'News, adverts or anything with no clear end. Never the only place that shows the progress.',
  hint: { ios: 'Press Start, then tap the black pill', android: 'Press Start, then tap the chip at the top' },
  note: 'This is a picture of what native code does. A website cannot draw here, and neither can Expo Go.',
  setup(ph) {
    ph.view.innerHTML = nav({ title: t('Bed 3', 'ערוגה 3') }) + `<div class="body"><div class="mapbox">${plan(2)}</div><div class="job"><div class="job-r"><span class="row-m"><b>${t('Drip line', 'קו טפטוף')}</b><small class="job-s">${t('12 litres, about 4 minutes', '12 ליטר, בערך 4 דקות')}</small></span></div><div class="meter"><i></i></div></div>${btn('go', t('Start watering', 'התחלת השקיה'), 'btn-main btn-wide', 'drop')}</div>`;
    const isle = island(ph), slot = ph.$('.chip-slot'), W = () => ph.size.w; let u = 0, done = false, live = false, card = null;
    const words = () => (done ? t('Bed 3 is watered', 'ערוגה 3 הושקתה') : t('Watering bed 3', 'ערוגה 3 בהשקיה'));
    const left = () => (done ? t('12 litres used', 'נוצלו 12 ליטר') : t(`${Math.ceil(12 * (1 - u))} litres left`, `נשארו ${Math.ceil(12 * (1 - u))} ליטר`));
    const full = () => `<button class="isle-b isle-f ${done ? 'is-done' : ''}" data-do="pill" aria-label="${words()}. ${left()}">${icon(done ? 'check' : 'timer')}<span><b>${words()}</b><small>${left()}</small></span>${ring()}</button>`;
    const small = () => `<button class="isle-b isle-s ${done ? 'is-done' : ''}" data-do="pill" aria-label="${words()}. ${left()}">${icon(done ? 'check' : 'timer')}<b>${done ? t('Done', 'סיום') : Math.round(u * 100) + '%'}</b></button>`;
    const grow = () => { isle.to('full', W() - 20, big() ? 98 : 82, full()); setRing(ph.isle, u); }, shrink = () => isle.to('small', 142, 34, small());
    const drop = () => {
      if (card) { const c = card; card = null; leave(c, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-20px)' }]); return; }
      card = make(`<div class="hcard ${done ? 'is-done' : ''}">${icon('drop')}<span><b>${words()}</b><small>${left()}</small><span class="track"><i></i></span></span></div>`); ph.layer.append(card); paint();
      enter(card, [{ opacity: 0, transform: 'translateY(-30px) scale(.96)' }, { opacity: 1, transform: 'none' }], 300);
    };
    const chip = () => { slot.innerHTML = `<button class="chip ${done ? 'is-done' : ''}" data-do="pill" aria-label="${words()}. ${left()}"><span>${icon(done ? 'check' : 'drop')}<b>${done ? t('Done', 'סיום') : Math.round(u * 100) + '%'}</b></span></button>`; };
    const paint = () => {
      ph.$('.meter i').style.transform = `scaleX(${u})`; ph.$('.job-s').textContent = left();
      if (ios()) { if (isle.mode === 'full') { setRing(ph.isle, u); const s = $('small', ph.isle); if (s) s.textContent = left(); } else { const b = $('.isle-s b', ph.isle); if (b && !done) b.textContent = Math.round(u * 100) + '%'; } }
      else { const b = $('.chip b', slot); if (b && !done) b.textContent = Math.round(u * 100) + '%'; if (card) { $('.track i', card).style.transform = `scaleX(${u})`; $('small', card).textContent = left(); } }
    };
    const press = () => { if (!live) return; if (!ios()) return drop(); const had = ph.isle.contains(document.activeElement); isle.mode === 'full' ? shrink() : grow(); if (had) $('button', ph.isle).focus({ preventScroll: true }); };
    ph.isle.onclick = e => { if (e.target.closest('[data-do=pill]')) press(); }; slot.onclick = e => { if (e.target.closest('[data-do=pill]')) press(); };
    act(ph.view, { go: b => {
      if (live && !done) return; u = 0; done = false; live = true; b.classList.add('is-busy'); $('span', b).textContent = t('Watering', 'בהשקיה'); say(words()); buzz(ph, 'tap');
      if (ios()) grow(); else { chip(); enter($('.chip', slot), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], 300); }
      runFor(ph, 3600, v => { u = v; paint(); }, () => {
        done = true; paint(); buzz(ph, 'good'); say(words()); b.classList.remove('is-busy'); $('span', b).textContent = t('Water again', 'השקיה נוספת');
        const had = ph.isle.contains(document.activeElement);
        if (ios()) { if (isle.mode === 'full') { grow(); $('.isle-f', ph.isle).classList.add('is-done'); if (had) $('button', ph.isle).focus({ preventScroll: true }); ph.later(() => { if (isle.mode === 'full' && !ph.isle.contains(document.activeElement)) shrink(); }, 1500); } else shrink(); }
        else { chip(); if (card) { card.remove(); card = null; drop(); } }
      });
    } });
  },
  async show(f) { await f.tap('[data-do=go]'); await f.rest(2000); if (!ios()) { await f.tap('.chip'); await f.rest(2600); await f.tap('.chip'); return; } await f.rest(3500); await f.tap('.isle-b'); },
  end: ph => (ios() ? !!ph.$('.isle-b.is-done') : !!ph.$('.chip.is-done')),
});

define({
  slug: 'live-activity', group: 'feedback', name: 'Live Activity', ios: 'Live Activity', android: 'Live Update, a progress notification',
  use: 'One event with a start and an end that people check often: a delivery, a match, a boarding gate.',
  avoid: 'Marketing, chat, or a slow process that takes days. An ordinary notification is enough there.',
  hint: { ios: 'Press Track, then watch the lock screen', android: 'Press Track, then watch the lock screen' },
  note: 'This is a picture of what native code does. A website cannot put a card on the lock screen, and neither can Expo Go.',
  setup(ph) {
    const steps = [t('Packed', 'נארז'), t('On the way', 'בדרך'), t('At the gate', 'ליד השער')]; let at = -1;
    ph.view.innerHTML = nav({ title: t('Compost', 'קומפוסט') }) + `<div class="body"><div class="order">${icon('truck')}<b>${t('3 bags, 40 litres each', '3 שקים, 40 ליטר כל אחד')}</b><small>${t('Arrives today', 'מגיע היום')}</small></div><ol class="steps">${steps.map(s => `<li><i>${icon('check')}</i><span>${s}</span></li>`).join('')}</ol>${btn('go', t('Track on lock screen', 'מעקב במסך הנעילה'), 'btn-main btn-wide', 'lock')}</div>`;
    const mark = n => { at = n; ph.$$('.steps li').forEach((l, i) => { l.classList.toggle('is-in', i <= n); l.setAttribute('aria-label', steps[i] + (i <= n ? t(', done', ', בוצע') : '')); }); };
    mark(0);
    act(ph.view, { go: () => {
      ph.el.dataset.bar = 'light';
      const lock = make(`<div class="over lockscreen"><div class="hills"><svg viewBox="0 0 320 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 420c70-60 130-50 190-20s90 10 130-16v276H0Z" fill="#2b6a58"/><path d="M0 500c60-40 120-20 180-6s100-10 140-30v196H0Z" fill="#1d5044"/><path d="M0 580c90-30 200-26 320-10v90H0Z" fill="#123a32"/></svg></div>
        <div class="lock-t"><small>${t('Monday 14 April', 'יום שני, 14 באפריל')}</small><strong dir="ltr">${ios() ? '10:24' : '10<br>24'}</strong></div>
        <button class="live" aria-label="${t('Open the order', 'פתיחת ההזמנה')}"><span class="live-h"><span class="live-i">${icon('truck')}</span><span class="row-m"><b class="live-a"></b><small class="live-b"></small></span><em class="live-c"></em></span><span class="line"><i></i><u></u></span></button></div>`);
      const me = open(ph, lock, { esc: () => back(), label: t('Lock screen', 'מסך נעילה'), focus: '.live' });
      const back = () => { if (me.closed) return; delete ph.el.dataset.bar; me.leave(); leave(lock, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6%)' }], 240); };
      const live = $('.live', lock); live.onclick = back;
      enter($('.hills', lock), [{ opacity: 0 }, { opacity: 1 }], 260); enter($('.lock-t', lock), [{ opacity: 0 }, { opacity: 1 }], 260);
      const lines = [[t('Compost is packed', 'הקומפוסט נארז'), t('Leaves the yard soon', 'יוצא בקרוב מהמחסן'), t('25 min', '25 דק׳')], [t('On the way', 'הקומפוסט בדרך'), t('Compost, 4 stops away', 'עוד 4 עצירות לפניך'), t('12 min', '12 דק׳')], [t('Compost is at the gate', 'הקומפוסט ליד השער'), t('Left beside the shed', 'הונח ליד המחסן'), t('Here', 'הגיע')]];
      const put = n => { mark(n); const [a, b, c] = lines[n]; $('.live-a', live).textContent = a; $('.live-b', live).textContent = b; $('.live-c', live).textContent = c; if (n === 2) { live.classList.add('is-done'); $('.live-i', live).innerHTML = icon('check'); enter($('.live-i svg', live), [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', offset: .6 }, { transform: 'none', opacity: 1 }], 360); buzz(ph, 'good'); } say(a); };
      put(0); enter(live, [{ opacity: 0, transform: 'translateY(46px) scale(.96)' }, { opacity: 1, transform: 'none' }], 460);
      runFor(ph, 4600, u => { lock.style.setProperty('--u', u); if (u > .3 && at === 0) put(1); }, () => put(2));
    } });
  },
  async show(f) { await f.tap('[data-do=go]'); await f.rest(6200); await f.tap('.live'); },
  end: ph => ph.$$('.steps .is-in').length === 3,
});

define({
  slug: 'hud', group: 'feedback', name: 'HUD', ios: 'System HUD, such as silent mode or volume', android: 'Volume panel',
  use: 'A setting changed at the press of a real button and one glance should confirm it.',
  avoid: 'Errors, choices or anything people must read. It leaves by itself.',
  hint: { ios: 'Switch silent mode, or change the volume', android: 'Switch silent mode, or change the volume' },
  note: 'Apps do not draw this one. The system shows it. Inside your own app, change the control itself and leave it there.',
  setup(ph) {
    let mute = false, vol = 6;
    ph.view.innerHTML = nav({ title: t('Sound', 'צליל') }) + `<div class="body"><div class="tune"><svg viewBox="0 0 92 52" aria-hidden="true"><path d="${[10, 22, 38, 26, 46, 30, 18, 34, 14, 8].map((h, i) => `M${i * 9 + 5} ${26 - h / 2}v${h}`).join('')}"/></svg><span class="row-m"><b>${t('Rain on leaves', 'גשם על עלים')}</b><small>${t('Plays when watering ends', 'נשמע בסוף ההשקיה')}</small></span></div><ul class="list"><li>${switchRow('mute', t('Silent mode', 'מצב שקט'), t('Nothing plays aloud', 'הטלפון לא משמיע צליל'), mute)}</li><li><div class="row row-tall"><span class="row-m"><b>${t('Volume', 'עוצמה')}</b><small class="vol-t"></small></span><span class="stepper"><button class="ib" data-do="down" aria-label="${t('Quieter', 'להחליש')}">${icon('minus')}</button><button class="ib" data-do="up" aria-label="${t('Louder', 'להגביר')}">${icon('plus')}</button></span></div></li></ul></div>`;
    const isle = ios() ? island(ph) : null; let panel = null, timer = 0;
    const words = () => { ph.$('.vol-t').textContent = t(`${vol} of 10`, `${vol} מתוך 10`); }; words();
    const hide = () => { if (isle) isle.to('rest', 94, 28, ''); else if (panel) { const p = panel; panel = null; leave(p, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${30 * side()}px)` }], 200); } };
    const show = kind => {
      ph.drop(timer); timer = ph.later(hide, 1700);
      if (isle) {
        if (kind === 'mute') isle.to('hud', big() ? 262 : 232, 36, `<span class="hud ${mute ? 'is-mute' : ''}">${icon(mute ? 'belloff' : 'bell')}<b>${mute ? t('Silent', 'שקט') : t('Sound on', 'צליל פועל')}</b></span>`);
        else { const same = $('.hud-v', ph.isle); if (same) same.style.setProperty('--v', vol / 10); else isle.to('hud', 246, 36, `<span class="hud hud-v" style="--v:${vol / 10}">${icon('sound')}<span class="hud-l"><i></i></span></span>`); }
        const s = $('.hud svg', ph.isle); if (kind === 'mute' && s) enter(s, [{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], 460);
        return;
      }
      if (!panel) { panel = make(`<div class="volp" aria-hidden="true"><span class="volp-m"></span><span class="volp-l"><i></i></span></div>`); ph.layer.append(panel); enter(panel, [{ opacity: 0, transform: `translateX(${46 * side()}px)` }, { opacity: 1, transform: 'none' }], 260); }
      panel.style.setProperty('--v', mute ? 0 : vol / 10); $('.volp-m', panel).innerHTML = icon(mute ? 'belloff' : 'bell'); $('.volp-m', panel).classList.toggle('is-off', mute);
    };
    act(ph.view, {
      mute: b => { mute = !mute; b.setAttribute('aria-checked', mute); buzz(ph, 'tick'); show('mute'); say(mute ? t('Silent', 'שקט') : t('Sound on', 'צליל פועל')); },
      up: () => { vol = Math.min(10, vol + 1); words(); show('vol'); say(ph.$('.vol-t').textContent); }, down: () => { vol = Math.max(0, vol - 1); words(); show('vol'); say(ph.$('.vol-t').textContent); },
    });
  },
  async show(f) { await f.tap('[data-do=mute]'); await f.rest(2200); await f.tap('[data-do=up]'); await f.tap('[data-do=up]'); },
  end: ph => ph.$('[data-do=mute]').getAttribute('aria-checked') === 'true',
});

define({
  slug: 'action-sheet', group: 'feedback', name: 'Action sheet', ios: 'Action sheet, called a confirmation dialog in SwiftUI', android: 'Modal bottom sheet with a list, or a menu',
  use: 'Two to four choices right after a press, above all when one of them deletes something.',
  avoid: 'Navigation, long lists or a plain yes or no question. Undo is kinder when the action can be undone.',
  hint: { ios: 'Tap the bin under the photo', android: 'Tap the bin under the photo' },
  setup(ph) {
    const st = { list: [0, 1, 2], at: 0, saved: false };
    ph.view.innerHTML = nav({ title: t('Photos', 'תמונות'), small: true }) + `<div class="photo"></div><footer class="toolbar"><span class="toolbar-t"></span>${tool('del', 'trash', t('Delete photo', 'מחיקת התמונה'))}</footer>`;
    const box = ph.$('.photo'), label = ph.$('.toolbar-t');
    const paint = () => {
      const has = st.list.length > 0; label.textContent = has ? t(`${st.at + 1} of ${st.list.length}`, `${st.at + 1} מתוך ${st.list.length}`) : '';
      ph.$('[data-do=del]').disabled = !has;
      box.innerHTML = has ? `<figure role="img" aria-label="${t('Photo of the garden, number', 'תמונה של הגינה, מספר')} ${st.list[st.at] + 1}">${PHOTOS[st.list[st.at]]}</figure>` : `<div class="blank">${icon('album')}<h5>${t('No photos left', 'לא נשארו תמונות')}</h5><p>${t('Press Reset under the phone to bring them back.', 'הכפתור <bdi>Reset</bdi> מתחת לטלפון יחזיר אותן.')}</p></div>`;
    };
    paint();
    const run = k => {
      if (k === 'save') { say(t('Copy saved', 'נשמר עותק')); toast(ph, { text: t('Copy saved to your phone', 'עותק נשמר בטלפון'), ms: 2600 }); return; }
      const fig = $('figure', box); st.list.splice(st.at, 1); st.at = Math.min(st.at, Math.max(0, st.list.length - 1)); buzz(ph, 'warn'); say(t('Photo deleted', 'התמונה נמחקה'));
      const next = () => { paint(); const n = $('figure,.blank', box); enter(n, [{ opacity: 0, transform: `translateX(${26 * side()}px)` }, { opacity: 1, transform: 'none' }], 280); };
      if (calm()) return next(); const b = ph.$('[data-do=del]').getBoundingClientRect(), f = fig.getBoundingClientRect();
      const a = fig.animate([{ transform: 'none', opacity: 1, borderRadius: '0px' }, { transform: `translate(${(b.left + b.width / 2 - f.left - f.width / 2)}px, ${(b.top + b.height / 2 - f.top - f.height / 2)}px) scale(.06)`, opacity: .2, borderRadius: '80px' }], { duration: 300, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' });
      a.onfinish = next;
    };
    act(ph.view, { del: () => {
      const item = (id, ic, label, bad) => `<button data-pick="${id}" class="${bad ? 'bad' : ''}">${ios() ? '' : icon(ic)}<span>${label}</span></button>`;
      const s = sheet(ph, { cls: ios() ? 'choices' : 'choices grabby', title: '', html: ios()
        ? `<div class="group"><p>${t('This photo is in the album Bed 3.', 'התמונה נמצאת באלבום ערוגה 3.')}</p>${item('save', 'save', t('Save a copy first', 'קודם לשמור עותק'))}${item('del', 'trash', t('Delete photo', 'מחיקת התמונה'), true)}</div><div class="group"><button data-pick="no" class="strong"><span>${t('Cancel', 'ביטול')}</span></button></div>`
        : `<p>${t('This photo is in the album Bed 3.', 'התמונה נמצאת באלבום ערוגה 3.')}</p>${item('save', 'save', t('Save a copy first', 'קודם לשמור עותק'))}${item('del', 'trash', t('Delete photo', 'מחיקת התמונה'), true)}${item('no', 'x', t('Cancel', 'ביטול'))}`, focus: '[data-pick]' });
      s.el.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b) return; s.shut(); if (b.dataset.pick !== 'no') run(b.dataset.pick); });
    } });
  },
  async show(f) { await f.tap('[data-do=del]'); await f.rest(900); await f.tap('[data-pick=del]'); },
  end: ph => ph.$('.toolbar-t').textContent.includes('2') && !ph.$('.over'),
});

define({
  slug: 'swipe-actions', group: 'feedback', name: 'Swipe actions', ios: 'Swipe actions, buttons behind the row', android: 'Swipe to dismiss, the whole row leaves',
  use: 'Quick, repeated work on rows of one kind, such as mail or tasks.',
  avoid: 'As the only way to do it. The same actions must also sit in a button people can see.',
  hint: { ios: 'Swipe a row to the side, or press its three dots', android: 'Throw a row to the side, or press its three dots' },
  setup(ph) {
    const list = ['courgette', 'basil', 'lettuce', 'mint', 'beans', 'leek', 'peas'].map((id, i) => ({ id, bed: [3, 2, 2, 1, 4, 5, 4][i], due: [0, 0, 1, 1, 3, 4, 5][i] })), wet = new Set();
    ph.view.innerHTML = nav({ title: t('This week', 'השבוע') }) + '<div class="body"><ul class="list"></ul></div>'; const ul = ph.$('.list');
    const sub = p => (wet.has(p.id) ? t('Watered', 'הושקה') : `${bed(p.bed)}, ${low(dueText(p.due))}`);
    const row = p => {
      const li = make(swipeItem(p.id, p.id, nm(p.id), sub(p)));
      const opts = b => menu(ph, b, [{ icon: 'drop', label: wet.has(p.id) ? t('Not watered', 'לא הושקה') : t('Mark as watered', 'סימון שהושקה'), fn: () => { wet.has(p.id) ? wet.delete(p.id) : wet.add(p.id); $('small', li).textContent = sub(p); } }, { icon: 'trash', kind: 'bad', label: t('Delete', 'מחיקה'), fn: () => li.removeNow() }]);
      li.addEventListener('click', e => { if (e.target.closest('[data-more]')) opts(e.target.closest('[data-more]')); else if (e.target.closest('[data-open]')) { if (li.classList.contains('is-open')) li.shut(); else if (ios()) li.peek(); else opts($('[data-more]', li)); } });
      swipeRow(ph, li, { more: opts, del: gone => { const i = list.indexOf(p); if (i < 0) return; list.splice(i, 1); gone(); buzz(ph, 'warn');
        toast(ph, { text: t(`${nm(p.id)} deleted`, `נמחק: ${nm(p.id)}`), label: t('Undo', 'ביטול'), fn: () => { list.splice(i, 0, p); const n = row(p); $$('.sw', ul).filter(x => !x.classList.contains('is-going'))[i] ? $$('.sw', ul).filter(x => !x.classList.contains('is-going'))[i].before(n) : ul.append(n); expand(n); say(t('Brought back', 'הוחזר')); } }); } });
      return li;
    };
    list.forEach(p => ul.append(row(p)));
  },
  async show(f) { const s = side(); if (ios()) { await f.drag('.sw:nth-child(2) .row', -150 * s, 0, 620, { fx: .7 }); await f.rest(700); await f.tap('.sw:nth-child(2) .act-del'); } else await f.drag('.sw:nth-child(2) .row', -190 * s, 0, 520, { fx: .75 }); await f.rest(1500); await f.tap('.toast button'); },
  end: ph => ph.$$('.sw').length === 7,
});

define({
  slug: 'haptic-feedback', group: 'feedback', name: 'Haptic feedback', ios: 'Haptics: selection, impact, notification', android: 'Haptic feedback constants',
  use: 'A value that ticks past steps, a thing that snaps into place, a result such as saved or refused.',
  avoid: 'Every tap or scroll, and never as the only signal. Standard switches already bring their own.',
  hint: { ios: 'Drag the slider, flip a switch, press Save', android: 'Drag the slider, flip a switch, press Save' },
  note: 'A website can vibrate most Android phones. It cannot vibrate most iPhones, so the lines beside the phone show it for the eye.',
  setup(ph) {
    ph.showBuzz = true; let on = true, frost = false, n = 3;
    ph.view.innerHTML = nav({ title: t('Reminders', 'תזכורות') }) + `<div class="body"><div class="cover cover-s">${PHOTOS[1]}</div><ul class="list"><li>${switchRow('frost', t('Frost alerts', 'התראות קרה'), '', frost)}</li><li><div class="row row-tall row-col"><span class="row-m"><b id="hs">${t('Water', 'השקיה')}</b><small class="hv"></small></span><input type="range" min="1" max="7" step="1" value="${n}" aria-labelledby="hs"></div></li><li>${switchRow('hap', t('Vibration', 'רטט'), t('Always let people turn it off', 'תמיד מאפשרים לכבות'), on)}</li></ul>${btn('save', t('Save', 'שמירה'), 'btn-main btn-wide')}<p class="felt" aria-hidden="true"></p></div>`;
    const names = { tick: t('Selection: a light tick', 'בחירה: נקישה קלה'), good: t('Success: two beats, rising', 'הצלחה: שתי פעימות עולות'), bad: t('Refused: three quick beats', 'נדחה: שלוש פעימות מהירות'), tap: t('Impact: one tap', 'מגע: נקישה אחת') };
    const feel = k => { if (!on) { ph.$('.felt').textContent = t('Vibration is off', 'הרטט כבוי'); return; } buzz(ph, k); ph.$('.felt').textContent = names[k]; };
    const r = ph.$('input'), show = () => { ph.$('.hv').textContent = everyText(n); r.setAttribute('aria-valuetext', everyText(n)); r.style.setProperty('--p', (n - 1) / 6); }; show();
    r.addEventListener('input', () => { if (+r.value === n) return; n = +r.value; show(); feel('tick'); });
    act(ph.view, { frost: b => { frost = !frost; b.setAttribute('aria-checked', frost); feel('tap'); }, hap: b => { on = !on; b.setAttribute('aria-checked', on); feel('tap'); }, save: b => { feel('good'); $('span', b).textContent = t('Saved', 'נשמר'); say(t('Saved', 'נשמר')); ph.later(() => { $('span', b).textContent = t('Save', 'שמירה'); }, 1600); } });
  },
  async show(f) { await f.tap('[data-do=frost]'); await f.rest(500); const r = f.ph.$('input'); for (const v of [4, 5, 6]) { r.value = v; r.dispatchEvent(new Event('input')); await f.rest(260); } await f.rest(300); await f.tap('[data-do=save]'); },
  end: ph => ph.$('[data-do=frost]').getAttribute('aria-checked') === 'true' && ph.el.dataset.buzz !== undefined,
});

const APPS = [['sprout', 'Furrow', 'תלם', 'a'], ['cloud', 'Sky', 'מזג אוויר', 'b'], ['album', 'Photos', 'תמונות', 'c'], ['timer', 'Timer', 'טיימר', 'd'], ['chat', 'Chat', 'הודעות', 'a'], ['plot', 'Plans', 'תוכניות', 'b'], ['sound', 'Radio', 'רדיו', 'd'], ['edit', 'Notes', 'פתקים', 'c'], ['basket', 'Market', 'שוק', 'a']];
define({
  slug: 'jiggle-mode', group: 'feedback', name: 'Jiggle mode', ios: 'Edit mode of the Home Screen, known as jiggle mode', android: 'None. One icon is picked up, the rest hold still',
  use: 'People arrange or remove their own things in a grid, now and then.',
  avoid: 'Lists that need exact order, or as a hidden way in. Give it an Edit button and always a Done.',
  hint: { ios: 'Hold an icon, then drag it or press its minus', android: 'Hold an icon, then drag it or press Remove' },
  setup(ph) {
    ph.el.dataset.bar = 'light'; let edit = false, sel = null; const apps = APPS.map((a, i) => ({ id: 'a' + i, ic: a[0], name: t(a[1], a[2]), c: a[3] }));
    ph.view.classList.add('homescreen'); ph.view.innerHTML = `<div class="home-top"><h4 class="nav-t" tabindex="-1">${t('Home screen', 'מסך הבית')}</h4></div><div class="grid"></div><div class="home-foot"></div>`;
    const grid = ph.$('.grid'), top = ph.$('.home-top'), foot = ph.$('.home-foot'); const cols = big() ? 2 : 3;
    const slot = i => { const w = grid.clientWidth / cols, h = big() ? 138 : 124, c = i % cols; return { x: (rtl() ? cols - 1 - c : c) * w, y: Math.floor(i / cols) * h, w, h }; };
    grid.style.height = Math.ceil(apps.length / cols) * (big() ? 138 : 124) + 'px';
    const place = (jump) => apps.forEach((a, i) => { const s = slot(i); if (a.held) return; if (jump) { a.sx.set(s.x); a.sy.set(s.y); } else { a.sx.to(s.x); a.sy.to(s.y); } });
    const bar = () => {
      top.innerHTML = `<h4 class="nav-t" tabindex="-1">${edit ? t('Editing', 'עריכה') : t('Home screen', 'מסך הבית')}</h4>${edit ? `${!ios() && sel ? `<button class="pill pill-bad" data-do="rm">${icon('trash')}<span>${t('Remove', 'הסרה')}</span></button>` : ''}<button class="pill" data-do="done"><span>${t('Done', 'סיום')}</span></button>` : ''}`;
      foot.innerHTML = edit ? '' : `<button class="pill" data-do="edit">${icon('edit')}<span>${t('Edit', 'עריכה')}</span></button>`;
      grid.classList.toggle('is-edit', edit); apps.forEach(a => { a.el.classList.toggle('is-sel', edit && sel === a); $('.app-x', a.el).tabIndex = edit && ios() ? 0 : -1; });
    };
    const start = a => { edit = true; sel = ios() ? null : a || apps[0]; buzz(ph, 'tap'); bar(); say(ios() ? t('Editing. Arrow keys move an icon.', 'מצב עריכה. מקשי החצים מזיזים סמל.') : t(`${sel.name} picked up`, `נבחר: ${sel.name}`)); };
    const stop = () => { const had = ph.view.contains(document.activeElement); edit = false; sel = null; bar(); if (had) $('[data-do=edit]', foot).focus({ preventScroll: true }); };
    const remove = a => { const i = apps.indexOf(a); if (i < 0) return; apps.splice(i, 1); a.el.inert = true; const back = document.activeElement; leave(a.el.firstElementChild, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], 200); ph.later(() => a.el.remove(), 260); sel = null; place(); bar(); buzz(ph, 'warn'); if (apps[0] && !back.isConnected || back === document.body) apps[Math.min(i, apps.length - 1)].el.querySelector('.app-b').focus({ preventScroll: true });
      toast(ph, { text: t(`${a.name} removed`, `הוסר: ${a.name}`), label: t('Undo', 'ביטול'), fn: () => { apps.splice(i, 0, a); a.held = false; draw(a); place(true); bar(); enter(a.el, [{ opacity: 0 }, { opacity: 1 }], 200); } }); };
    function draw(a) {
      a.el = make(`<div class="app" data-id="${a.id}" style="--d:${(parseInt(a.id.slice(1), 10) % 4) * -70}ms;--in:${parseInt(a.id.slice(1), 10) * 24}ms"><div class="app-w"><button class="app-b"><span class="app-i tone-${a.c}">${icon(a.ic)}</span><span class="app-n">${a.name}</span></button><button class="app-x" tabindex="-1" aria-label="${t('Remove', 'הסרת')} ${a.name}"><i>${icon('minus')}</i></button></div></div>`);
      const s = slot(0); a.el.style.width = s.w + 'px'; a.el.style.height = s.h + 'px'; grid.append(a.el);
      a.sx = new Spring(0, v => { a.x = v; a.el.style.transform = `translate(${a.x || 0}px,${a.y || 0}px)`; }); a.sy = new Spring(0, v => { a.y = v; a.el.style.transform = `translate(${a.x || 0}px,${a.y || 0}px)`; });
    }
    apps.forEach(draw); place(true); bar();
    const of = n => apps.find(a => a.el === n.closest('.app'));
    /* dragging an icon, both axes at once */
    grid.addEventListener('pointerdown', e => {
      const n = e.target.closest('.app-b'); if (!edit || !n || e.button > 0) return; const a = of(n); if (!a) return; if (!ios() && sel !== a) { sel = a; bar(); }
      const ox = e.clientX, oy = e.clientY, x0 = a.sx.x, y0 = a.sy.x; let on = false;
      const mv = m => { if (m.pointerId !== e.pointerId) return; const dx = m.clientX - ox, dy = m.clientY - oy; if (!on && Math.hypot(dx, dy) < 6) return; if (!on) { on = true; a.held = true; a.el.classList.add('is-held'); }
        a.sx.set(x0 + dx); a.sy.set(y0 + dy); const s = slot(0), cx = a.sx.x + s.w / 2, cy = a.sy.x + s.h / 2; let best = 0, bd = 1e9; apps.forEach((_, i) => { const q = slot(i), d = Math.hypot(q.x + s.w / 2 - cx, q.y + s.h / 2 - cy); if (d < bd) { bd = d; best = i; } });
        const now = apps.indexOf(a); if (best !== now) { apps.splice(now, 1); apps.splice(best, 0, a); place(); buzz(ph, 'tick'); }
        a.over = !ios() && a.sy.x < -34; top.classList.toggle('is-over', a.over); };
      const up = m => { if (m.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); top.classList.remove('is-over'); if (!on) return; a.held = false; a.el.classList.remove('is-held'); if (a.over) { a.over = false; remove(a); } else place(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    grid.addEventListener('touchmove', e => { if (edit && e.cancelable && e.target.closest('.app-b')) e.preventDefault(); }, { passive: false });
    hold(grid, '.app-b', 520, n => { if (!edit) start(of(n)); }, (n, e) => { if (edit) return; grid.querySelectorAll('.is-hold').forEach(x => x.classList.remove('is-hold')); if (n) n.classList.add('is-hold'); });
    grid.addEventListener('click', e => { const x = e.target.closest('.app-x'); if (x && edit) remove(of(x)); });
    grid.addEventListener('keydown', e => { const n = e.target.closest('.app-b'); if (!n || !edit) return; if (e.key === 'Escape') return stop(); const a = of(n), i = apps.indexOf(a), k = { ArrowLeft: rtl() ? 1 : -1, ArrowRight: rtl() ? -1 : 1, ArrowUp: -cols, ArrowDown: cols }[e.key]; if (k === undefined) return; e.preventDefault(); const j = clamp(i + k, 0, apps.length - 1); apps.splice(i, 1); apps.splice(j, 0, a); place(); say(t(`${a.name}, place ${j + 1}`, `${a.name}, מקום ${j + 1}`)); });
    grid.addEventListener('focusin', e => { const n = e.target.closest('.app-b'); if (edit && !ios() && n) { const a = of(n); if (a && a !== sel) { sel = a; const f = document.activeElement; bar(); f.focus({ preventScroll: true }); } } });
    act(ph.view, { edit: () => { start(); $('.app-b', grid).focus({ preventScroll: true }); }, done: stop, rm: () => sel && remove(sel) });
    ph.away = () => { if (edit) stop(); };
  },
  async show(f) { await f.hold('.app:nth-child(5) .app-b', 640); await f.rest(700); if (ios()) await f.tap('.app:nth-child(3) .app-x'); else { await f.tap('.app:nth-child(3) .app-b'); await f.tap('[data-do=rm]'); } await f.rest(500); await f.drag('.app:nth-child(2) .app-i', -94 * side(), 120, 700); await f.rest(300); await f.tap('[data-do=done]'); },
  end: ph => ph.$$('.app').length === 8,
});

define({
  slug: 'symbol-effect', group: 'feedback', name: 'Symbol effect', ios: 'Symbol effects: bounce, replace, variable colour', android: 'Animated icons, with a change of button shape',
  use: 'An icon changes state and the movement says which way: filled is on, moving is working.',
  avoid: 'Icons that move to get attention, or a change that only the movement shows.',
  hint: { ios: 'Press each of the three buttons', android: 'Press each of the three buttons' },
  setup(ph) {
    const s = { heart: false, bell: false, find: 0 };
    ph.view.innerHTML = nav({ title: t('Black kale', 'קייל שחור') }) + `<div class="body"><div class="portrait portrait-s">${plant('kale', 'pic-xl')}</div><ul class="syms"><li><button class="sym sym-heart" data-do="heart" aria-pressed="false" aria-label="${t('Favourite', 'מועדף')}">${icon('heart')}</button><span></span></li><li><button class="sym sym-bell" data-do="bell" aria-pressed="false" aria-label="${t('Remind me', 'תזכורת')}">${icon('bell')}</button><span></span></li><li><button class="sym sym-find" data-do="find" aria-label="${t('Find the soil sensor', 'חיפוש חיישן הלחות')}">${icon('waves')}</button><span></span></li></ul><dl class="facts"><div><dt>${t('Place', 'מקום')}</dt><dd>${bed(1)}</dd></div><div><dt>${t('Watering', 'השקיה')}</dt><dd>${everyText(4)}</dd></div></dl></div>`;
    const lab = ph.$$('.syms span'); const paint = () => { lab[0].textContent = s.heart ? t('Saved', 'שמור') : t('Save', 'שמירה'); lab[1].textContent = s.bell ? t('Reminder on', 'תזכורת פועלת') : t('Remind me', 'תזכורת'); lab[2].textContent = [t('Find sensor', 'חיפוש חיישן'), t('Searching', 'מחפשים'), t('Connected', 'מחובר')][s.find]; }; paint();
    const kick = (b, fr, ms) => { if (!calm()) $('svg', b).animate(fr, { duration: ms, easing: 'ease-out' }); };
    act(ph.view, {
      heart: b => { s.heart = !s.heart; b.setAttribute('aria-pressed', s.heart); buzz(ph, 'tap'); paint(); if (s.heart) kick(b, [{ transform: 'scale(.72) rotate(-16deg)' }, { transform: 'scale(1.24) rotate(7deg)', offset: .45 }, { transform: 'scale(.95)', offset: .75 }, { transform: 'none' }], 460); },
      bell: b => { s.bell = !s.bell; b.setAttribute('aria-pressed', s.bell); buzz(ph, 'tap'); paint(); if (s.bell) kick(b, [0, 20, -16, 11, -7, 3, 0].map(a => ({ transform: `rotate(${a}deg)` })), 720); },
      find: b => { if (s.find === 1) return; s.find = 1; b.classList.remove('is-found'); b.classList.add('is-find'); paint(); say(t('Searching', 'מחפשים')); ph.later(() => { s.find = 2; b.classList.remove('is-find'); b.classList.add('is-found'); paint(); buzz(ph, 'good'); say(t('Connected', 'מחובר')); kick(b, [{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], 320); }, 2700); },
    });
  },
  async show(f) { await f.tap('[data-do=heart]'); await f.rest(500); await f.tap('[data-do=bell]'); await f.rest(700); await f.tap('[data-do=find]'); await f.rest(2800); },
  end: ph => !!ph.$('.is-found') && ph.$('.sym-heart').getAttribute('aria-pressed') === 'true',
});

define({
  slug: 'shake-to-undo', group: 'feedback', name: 'Shake to undo', ios: 'Undo and redo by shaking', android: 'None. Use an Undo button',
  use: 'Support it where people type, because iPhone owners know it. The system brings it for text fields.',
  avoid: 'As the only undo. Phones shake by accident, and some people cannot shake one.',
  hint: { ios: 'Press Shake the phone, or shake a real one', android: 'Android has no such gesture, so press Undo' },
  setup(ph) {
    const first = t('Peas are up in bed 4.', 'האפונה נבטה בערוגה 4.'), extra = t('Tie them to the net on Sunday.', 'לקשור אותה לרשת ביום ראשון.');
    let past = [], ahead = [], on = true, busy = false, last = first;
    ph.view.innerHTML = nav({ title: t('Note', 'פתק'), small: true, tools: tool('undo', 'undo', t('Undo', 'ביטול פעולה'), 'ib-undo') }) + `<div class="body body-note"><textarea aria-label="${t('Note', 'פתק')}" spellcheck="false">${first}</textarea>${btn('add', t('Add a line', 'הוספת שורה'), 'btn-soft', 'plus')}${ios() ? `<ul class="list">${`<li>${switchRow('on', t('Shake to undo', 'ניעור לביטול'), '', true)}</li>`}</ul>${btn('shake', t('Shake the phone', 'ניעור הטלפון'), 'btn-main btn-wide')}` : `<p class="tip">${t('Nobody expects a shake here. A button people can see does the job.', 'כאן אף אחד לא מצפה לניעור. כפתור גלוי עושה את העבודה.')}</p>`}</div>`;
    const ta = ph.$('textarea'), un = ph.$('[data-do=undo]'); const mark = () => { un.disabled = !past.length; };
    const keep = v => { past.push(last); ahead = []; last = v; ta.value = v; mark(); }; mark();
    ta.addEventListener('input', () => { past.push(last); if (past.length > 60) past.shift(); last = ta.value; mark(); });
    const undo = () => { if (!past.length) return; const had = document.activeElement === un; last = past.pop(); ta.value = last; mark(); if (had && un.disabled) ta.focus({ preventScroll: true }); buzz(ph, 'tap'); say(t('Undone', 'הפעולה בוטלה')); };
    const shake = () => {
      if (busy) return; busy = true;
      const go = () => { busy = false; if (!on || !ios()) return; buzz(ph, 'warn'); alertBox(ph, past.length ? { title: t('Undo typing?', 'לבטל את ההקלדה?'), text: t('The last change goes away.', 'השינוי האחרון יוסר.'), buttons: [{ label: t('Cancel', 'להשאיר') }, { label: t('Undo', 'לבטל'), kind: 'strong', fn: undo }] } : { title: t('Nothing to undo', 'אין מה לבטל'), text: t('Add a line first, then shake.', 'קודם מוסיפים שורה ואז מנערים.'), buttons: [{ label: t('Close', 'סגירה'), kind: 'strong' }] }); };
      if (calm()) return go();
      ph.el.animate([0, -5, 5, -4.5, 4, -2, 0].map((a, i) => ({ transform: `rotate(${a}deg) translateX(${a * 1.2}px)`, offset: i / 6 })), { duration: 560, easing: 'ease-in-out' }); ph.later(go, 560);
    };
    act(ph.view, { undo, add: () => keep(last + (last ? '\n' : '') + extra), shake: async () => { const M = window.DeviceMotionEvent; if (M && M.requestPermission && !ph.motion && matchMedia('(pointer: coarse)').matches) { try { ph.motion = await M.requestPermission(); } catch (e) { ph.motion = 'denied'; } } shake(); }, on: b => { on = !on; b.setAttribute('aria-checked', on); const s = ph.$('[data-do=shake]'); s.disabled = !on; } });
    ph.shake = shake;
    if (!ph.heard) { ph.heard = true; let hits = [], px = null; addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (!a || a.x === null || !ph.near) return; const now = performance.now(); if (px !== null && Math.abs(a.x - px) > 14) hits.push(now); px = a.x; hits = hits.filter(h => now - h < 700); if (hits.length >= 4) { hits = []; ph.shake(); } }); }
  },
  async show(f) { await f.tap('[data-do=add]'); await f.rest(700); if (ios()) { await f.tap('[data-do=shake]'); await f.rest(1500); await f.tap('.alert .strong'); } else await f.tap('[data-do=undo]'); },
  end: ph => !ph.$('textarea').value.includes('\n') && ph.$('[data-do=undo]').disabled,
});
