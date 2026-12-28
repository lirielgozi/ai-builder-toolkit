/* Furrow, an invented garden app. The large phone runs all of it, the small phones borrow its rows. */
const NAMES = {
  basil: ['Basil', 'בזיליקום'], peas: ['Sugar peas', 'אפונת שלג'], kale: ['Black kale', 'קייל שחור'], courgette: ['Courgette', 'קישוא'],
  lettuce: ['Butter lettuce', 'חסה'], leek: ['Winter leek', 'כרישה'], mint: ['Mint', 'נענע'], beans: ['Broad beans', 'פול'],
};
const nm = id => t(...NAMES[id]);
const bed = n => `${t('Bed', 'ערוגה')} ${n}`;
const everyText = n => (n === 1 ? t('Every day', 'כל יום') : n === 2 ? t('Every 2 days', 'כל יומיים') : `${t('Every', 'כל')} ${n} ${t('days', 'ימים')}`);
const low = s => (S.lang === 'en' ? s[0].toLowerCase() + s.slice(1) : s);
const dueText = n => (n === 0 ? t('Water today', 'השקיה היום') : n === 1 ? t('Water tomorrow', 'השקיה מחר') : n === 2 ? t('Water in 2 days', 'השקיה בעוד יומיים') : t(`Water in ${n} days`, `השקיה בעוד ${n}\u00a0ימים`));
const swipeItem = (id, pic, title, sub) => `<li class="sw" data-id="${id}"><div class="acts"></div><div class="front"><button class="row" data-open="${id}">${plant(pic)}<span class="row-m"><b dir="auto">${title}</b><small>${sub}</small></span></button><button class="ib row-more" data-more="${id}" aria-label="${t('More for', 'עוד על')} ${title}">${icon(ios() ? 'more' : 'dots')}</button></div></li>`;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const garden = {
  slug: 'garden',
  fresh: () => ({
    tab: 'plants', open: null, n: 20, seen: {},
    plants: [
      { id: 'p1', pic: 'basil', bed: 2, every: 1, due: 0 }, { id: 'p2', pic: 'peas', bed: 4, every: 3, due: 0 }, { id: 'p3', pic: 'kale', bed: 1, every: 4, due: 2, fav: true },
      { id: 'p4', pic: 'courgette', bed: 3, every: 2, due: 0 }, { id: 'p5', pic: 'lettuce', bed: 2, every: 2, due: 1 }, { id: 'p6', pic: 'leek', bed: 5, every: 5, due: 3 }, { id: 'p7', pic: 'mint', bed: 1, every: 2, due: 1 },
    ], wet: [],
  }),
  setup(ph) {
    const st = ph.state || (ph.state = garden.fresh());
    const did = k => ph.did && ph.did(k);
    const name = p => (p.name ? esc(p.name) : nm(p.pic)), find = id => st.plants.find(p => p.id === id);
    ph.view.innerHTML = `<div class="stage"><section class="pg pg-root"></section><section class="pg pg-in" hidden></section><i class="edge edge-s" hidden></i><i class="edge edge-e" hidden></i></div>${ios() ? '' : `<button class="fab" data-do="add" aria-label="${t('Add a plant', 'הוספת צמח')}">${icon('plus')}</button>`}${tabBar([{ id: 'today', icon: 'sun', label: t('Today', 'היום') }, { id: 'plants', icon: 'sprout', label: t('Plants', 'צמחים') }, { id: 'harvest', icon: 'basket', label: t('Harvest', 'יבול') }], st.tab)}`;
    const root = ph.$('.pg-root'), inn = ph.$('.pg-in'), edges = ph.$$('.edge'), scroll = {};
    ph.view.classList.add('has-tabs');

    const screens = {
      today() {
        const due = st.plants.filter(p => p.due === 0 || st.wet.includes(p.id)), later = st.plants.filter(p => !due.includes(p)).sort((a, b) => a.due - b.due), left = due.filter(p => !st.wet.includes(p.id)).length;
        return nav({ title: t('Today', 'היום') }) + `<div class="body"><p class="lead">${left ? t(`${left} left to water`, left === 1 ? 'נשאר צמח אחד להשקיה' : `נשארו ${left} צמחים להשקיה`) : t('Everything is watered', 'הכול מושקה')}</p>
          <ul class="list">${due.map(p => `<li><button class="row" role="checkbox" aria-checked="${st.wet.includes(p.id)}" data-wet="${p.id}"><span class="tick">${icon('check')}</span><span class="row-m"><b dir="auto">${name(p)}</b><small>${bed(p.bed)}</small></span></button></li>`).join('')}</ul>
          <h5>${t('Later this week', 'בהמשך השבוע')}</h5><ul class="list">${later.map(p => `<li><button class="row" data-open="${p.id}">${plant(p.pic)}<span class="row-m"><b dir="auto">${name(p)}</b><small>${dueText(p.due)}</small></span>${ios() ? turn('next') : ''}</button></li>`).join('')}</ul></div>`;
      },
      plants() {
        return nav({ title: t('Plants', 'צמחים'), tools: ios() ? tool('add', 'plus', t('Add a plant', 'הוספת צמח'), 'ib-main') : '' }) + `<div class="body">${st.plants.length ? `<ul class="list">${st.plants.map(p => swipeItem(p.id, p.pic, name(p), `${bed(p.bed)}, ${low(dueText(p.due))}`)).join('')}</ul>` : `<div class="blank">${icon('sprout')}<h5>${t('No plants yet', 'עוד אין צמחים')}</h5><p>${t('Add the first one and see when to water it.', 'אפשר להוסיף את הראשון ולראות מתי להשקות.')}</p>${btn('add', t('Add a plant', 'הוספת צמח'), 'btn-main')}</div>`}</div>`;
      },
      harvest() {
        const weeks = [0.4, 0.9, 0.7, 1.3, 1.1, 2.0], top = 2;
        const log = [['peas', 620, t('Sunday', 'יום ראשון')], ['lettuce', 340, t('Friday', 'יום שישי')], ['basil', 85, t('Friday', 'יום שישי')], ['courgette', 955, t('Wednesday', 'יום רביעי')]];
        return nav({ title: t('Harvest', 'יבול') }) + `<div class="body"><p class="figure"><strong>6.4 ${t('kg', 'ק"ג')}</strong><span>${t('in the last six weeks', 'בששת השבועות האחרונים')}</span></p>
          <div class="bars" role="img" aria-label="${t('Kilograms each week: ', 'קילוגרמים בכל שבוע: ')}${weeks.join(', ')}">${weeks.map((w, i) => `<span class="${i === 5 ? 'is-now' : ''}"><i style="height:${(w / top) * 100}%"></i><small>${w.toFixed(1)}</small></span>`).join('')}</div>
          <h5>${t('Picked this week', 'נקטף השבוע')}</h5><ul class="list">${log.map(l => `<li><div class="row">${plant(l[0])}<span class="row-m"><b>${nm(l[0])}</b><small>${l[2]}</small></span><span class="row-v">${l[1]} ${t('g', 'גרם')}</span></div></li>`).join('')}</ul></div>`;
      },
    };
    const paint = () => {
      root.innerHTML = screens[st.tab](); const body = $('.body', root); body.scrollTop = scroll[st.tab] || 0;
      body.addEventListener('scroll', () => { scroll[st.tab] = body.scrollTop; }, { passive: true });
      const fab = ph.$('.fab'); if (fab) fab.hidden = st.tab !== 'plants' || !!st.open;
      $$('.sw', root).forEach(li => swipeRow(ph, li, { more: b => rowMenu(li.dataset.id, b, li), del: gone => remove(li.dataset.id, gone) }));
    };
    const paintIn = () => {
      const p = find(st.open); if (!p) return;
      inn.innerHTML = nav({ title: '', back: screens_title(), tools: `<button class="ib ib-heart" aria-pressed="${!!p.fav}" data-do="fav" aria-label="${t('Favourite', 'מועדף')}">${icon('heart')}</button>${tool('edit', 'edit', t('Edit', 'עריכה'))}` }) + `<div class="body"><div class="portrait">${plant(p.pic, 'pic-xl')}<h4 class="nav-t" tabindex="-1" dir="auto">${name(p)}</h4><p>${st.wet.includes(p.id) ? t('Watered today', 'הושקה היום') : dueText(p.due)}</p></div>
        ${btn('water', st.wet.includes(p.id) ? t('Watered', 'הושקה') : t('Mark as watered', 'סימון שהושקה'), `btn-main btn-wide ${st.wet.includes(p.id) ? 'is-done' : ''}`, st.wet.includes(p.id) ? 'check' : 'drop')}
        <dl class="facts"><div><dt>${t('Place', 'מקום')}</dt><dd>${bed(p.bed)}</dd></div><div><dt>${t('Watering', 'השקיה')}</dt><dd>${everyText(p.every)}</dd></div><div><dt>${t('Planted', 'נשתל')}</dt><dd>${t('12 April', '12 באפריל')}</dd></div></dl>
        ${btn('del', t('Delete plant', 'מחיקת הצמח'), 'btn-bad btn-wide', 'trash')}</div>`;
    };
    const screens_title = () => ({ today: t('Today', 'היום'), plants: t('Plants', 'צמחים'), harvest: t('Harvest', 'יבול') }[st.tab]);

    /* One value drives both screens: 0 is the list, 1 is the plant. */
    let tug = 1;
    const go = new Spring(st.open ? 1 : 0, v => {
      inn.hidden = v < .002 && !st.open; const far = 1 - v; root.style.visibility = v > .998 && st.open ? 'hidden' : '';
      if (ios()) {
        inn.style.transform = `translateX(${far * 100 * side()}%)`; inn.style.opacity = 1;
        root.style.transform = `translateX(${-v * 26 * side()}%)`; root.style.opacity = 1 - v * .35;
      } else {
        const pull = clamp(far, 0, 1); inn.style.transform = `translateX(${pull * 34 * tug}%) scale(${1 - pull * .16})`; inn.style.opacity = clamp(1.5 - pull * 1.8, 0, 1); inn.style.borderRadius = `${Math.min(30, pull * 120)}px`;
        root.style.transform = `scale(${1 - v * .04})`; root.style.opacity = 1;
      }
    }, { k: 300, c: 32 });
    const settle = () => { const on = !!st.open; root.inert = on; inn.inert = !on; edges.forEach((e, i) => { e.hidden = !on || (ios() && i > 0); }); const fab = ph.$('.fab'); if (fab) fab.hidden = on || st.tab !== 'plants'; };
    const push = id => { const from = document.activeElement; st.open = id; st.from = id; paintIn(); inn.hidden = false; tug = side(); settle(); if (calm()) { go.set(1); enter(inn, []); } else go.to(1); if (root.contains(from) || ph.el.contains(from)) $('[data-do=back]', inn).focus({ preventScroll: true }); did('open'); };
    const pop = v => {
      if (!st.open) return; const had = inn.contains(document.activeElement), id = st.open; st.open = null; paint(); settle();
      go.to(0, { v, k: 380, c: 38, done: () => { inn.hidden = true; } });
      if (calm()) enter(root, []);
      root.style.visibility = ''; if (had) { const r = $(`[data-open="${id}"]`, root) || ph.$('.nav-t'); r.focus({ preventScroll: true }); } did('back');
    };
    edges.forEach((edge, i) => {
      const s = i === 0 ? side() : -side(); let from = 1;
      drag(edge, {
        grab: () => { const m = go.moving; if (m) { go.stop(); from = go.x; tug = s; } return m; },
        can: d => d === s, begin: () => { from = go.x; go.stop(); tug = s; ph.el.classList.add('is-edge'); },
        move: d => { const f = (d * s) / ph.size.w; go.set(clamp(from - (ios() ? f : f * .62), 0, 1)); },
        end: (d, v, off) => { ph.el.classList.remove('is-edge'); const u = -(v * s) / ph.size.w, aim = go.x + u * .18; if (!off && aim < (ios() ? .5 : .78)) pop(u); else go.to(1, { v: u }); },
      });
    });

    function remove(id, gone) {
      const i = st.plants.findIndex(p => p.id === id); if (i < 0) return; const [p] = st.plants.splice(i, 1); did('swipe');
      if (gone) { gone(); ph.later(() => { if (!st.plants.length) paint(); }, 420); } else paint();
      buzz(ph, 'warn');
      toast(ph, { text: t(`${name(p)} deleted`, `נמחק: ${name(p)}`), label: t('Undo', 'ביטול'), fn: () => { st.plants.splice(i, 0, p); paint(); const li = $(`.sw[data-id="${id}"]`, root); if (li) expand(li); did('undo'); say(t('Brought back', 'הוחזר')); } });
    }
    function wet(id) { const i = st.wet.indexOf(id); if (i < 0) st.wet.push(id); else st.wet.splice(i, 1); buzz(ph, 'tick'); did('water'); }
    function rowMenu(id, b, li) {
      menu(ph, b, [
        { icon: 'drop', label: st.wet.includes(id) ? t('Not watered', 'לא הושקה') : t('Mark as watered', 'סימון שהושקה'), fn: () => { wet(id); say(t('Saved', 'נשמר')); } },
        { icon: 'edit', label: t('Edit', 'עריכה'), fn: () => form(id) },
        { icon: 'trash', kind: 'bad', label: t('Delete', 'מחיקה'), fn: () => li.removeNow() },
      ]);
    }
    function form(id) {
      const p = id ? find(id) : { bed: 3, every: 2 }, first = id ? (p.name || nm(p.pic)) : '', d = { bed: p.bed, every: p.every }; const kb = ph.kb || keyboard(ph);
      const beds = () => segs('bed', [1, 2, 3, 4, 5].map(n => [String(n), n]), String(d.bed), t('Bed', 'ערוגה'));
      const s = sheet(ph, {
        title: id ? t('Edit plant', 'עריכת צמח') : t('New plant', 'צמח חדש'), cancel: t('Cancel', 'ביטול'), done: id ? t('Save', 'שמירה') : t('Add', 'הוספה'), focus: '#gname',
        html: `<label class="field"><span>${t('Name', 'שם')}</span><input id="gname" dir="auto" autocomplete="off" maxlength="32" value="${esc(first)}"><em class="err" id="gerr" hidden>${icon('alert')}${t('Give it a name first', 'צריך לתת שם')}</em></label>
          <div class="field"><span>${t('Bed', 'ערוגה')}</span><div class="bedbox">${beds()}</div></div>
          <div class="field field-r"><span>${t('Water', 'השקיה')}<b class="ev" aria-live="polite">${everyText(d.every)}</b></span><span class="stepper"><button class="ib" data-do="less" aria-label="${t('More often', 'לעתים קרובות יותר')}">${icon('minus')}</button><button class="ib" data-do="plus" aria-label="${t('Less often', 'לעתים רחוקות יותר')}">${icon('plus')}</button></span></div>`,
        ask: (show, yes) => {
          const dirty = $('#gname', s.el).value.trim() !== first || d.bed !== p.bed || d.every !== p.every; if (!show) return dirty;
          kb.hide(); alertBox(ph, { title: t('Discard changes?', 'לוותר על השינויים?'), text: t('What you typed will be lost.', 'מה שהוקלד לא יישמר.'), buttons: [{ label: t('Keep editing', 'להמשיך לערוך') }, { label: t('Discard', 'לוותר'), kind: 'bad', fn: yes }] }); return true;
        },
        onDone: el => {
          const i = $('#gname', el), v = i.value.trim();
          if (!v) { $('#gerr', el).hidden = false; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'gerr'); i.focus({ preventScroll: true }); buzz(ph, 'bad'); return false; }
          if (v !== first) p.name = v; p.bed = d.bed; p.every = d.every;
          if (!id) { const guess = Object.keys(NAMES).find(k => NAMES[k].some(n => v.toLowerCase().includes(n.split(' ').pop().toLowerCase()))) || 'beans'; st.plants.unshift({ id: 'n' + st.n++, pic: guess, due: 0, ...p }); st.tab = 'plants'; scroll.plants = 0; $$('[data-tab]', ph.view).forEach(b => b.toggleAttribute('aria-current', false)); ph.$('[data-tab=plants]').setAttribute('aria-current', 'page'); place(true); }
          if (st.open) paintIn(); paint(); if (!id) expand($('.sw', root)); buzz(ph, 'good'); did('add'); say(t('Saved', 'נשמר')); return true;
        },
        onClose: () => kb.hide(),
      });
      const i = $('#gname', s.el); kb.bind(i, () => ({ type: 'text', ret: t('Done', 'סיום'), onRet: () => i.blur() })); if (document.activeElement === i) kb.show(i, { ret: t('Done', 'סיום'), onRet: () => i.blur() });
      i.addEventListener('input', () => { if (i.value.trim()) { $('#gerr', s.el).hidden = true; i.removeAttribute('aria-invalid'); } });
      s.el.addEventListener('click', e => { const b = e.target.closest('[data-seg=bed]'); if (b) { d.bed = +b.dataset.v; const had = b === document.activeElement; $('.bedbox', s.el).innerHTML = beds(); if (had) $('[aria-checked=true]', $('.bedbox', s.el)).focus({ preventScroll: true }); buzz(ph, 'tick'); } });
      arrows(s.el);
      const step = n => { d.every = clamp(d.every + n, 1, 14); $('.ev', s.el).textContent = everyText(d.every); buzz(ph, 'tick'); };
      act(s.el, { less: () => step(-1), plus: () => step(1) });
    }
    ph.view.addEventListener('click', e => {
      const b = e.target.closest('[data-open],[data-more],[data-wet]'); if (!b) return;
      if (b.dataset.more) rowMenu(b.dataset.more, b, b.closest('.sw')); else if (b.dataset.open) { const li = b.closest('.sw.is-open'); if (li) li.shut(); else push(b.dataset.open); }
      else { wet(b.dataset.wet); b.setAttribute('aria-checked', st.wet.includes(b.dataset.wet)); const n = st.plants.filter(p => p.due === 0 && !st.wet.includes(p.id)).length; $('.lead', root).textContent = n ? t(`${n} left to water`, n === 1 ? 'נשאר צמח אחד להשקיה' : `נשארו ${n} צמחים להשקיה`) : t('Everything is watered', 'הכול מושקה'); }
    });
    act(ph.view, {
      add: () => form(), back: () => pop(), edit: () => form(st.open),
      fav: b => { const p = find(st.open); p.fav = !p.fav; b.setAttribute('aria-pressed', p.fav); buzz(ph, 'tap'); if (p.fav) enter($('svg', b), [{ transform: 'scale(.7) rotate(-14deg)' }, { transform: 'scale(1.18) rotate(6deg)', offset: .5 }, { transform: 'none' }], 420); },
      water: () => { wet(st.open); const y = $('.body', inn).scrollTop; paintIn(); $('.body', inn).scrollTop = y; $('[data-do=water]', inn).focus({ preventScroll: true }); say(t('Saved', 'נשמר')); },
      del: () => { const id = st.open; pop(); ph.later(() => { const li = $(`.sw[data-id="${id}"]`, root); if (li) li.removeNow(); else remove(id); }, calm() ? 0 : 260); },
    });
    paint(); if (st.open) paintIn(); settle();
    const place = tabs(ph, (id, same) => {
      if (st.open) { st.open = null; settle(); go.set(0); inn.hidden = true; }
      if (same) { const b = $('.body', root); b.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); if (!$('.body', root)) paint(); return; }
      st.tab = id; paint(); enter($('.body', root), [{ opacity: 0 }, { opacity: 1 }], 160); did('tab');
    });
    ph.replace = () => place(true);
  },
};
