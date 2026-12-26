(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* storage is blocked, the choice lasts for this visit */ } }
  };
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* refused, as in a sandboxed frame */ }
    const back = document.activeElement, box = document.createElement('textarea');
    box.value = text; box.className = 'sh-sr'; box.readOnly = true;
    document.body.append(box); box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* the caller shows the text instead */ }
    box.remove(); back?.focus({ preventScroll: true });
    return ok;
  };

  /* Theme. "System" gives the root back whatever the host had set. */
  const picks = $$('[data-theme-pick] input');
  const host = root.getAttribute('data-theme');
  const setTheme = v => {
    if (v !== 'system') root.setAttribute('data-theme', v);
    else if (host) root.setAttribute('data-theme', host);
    else root.removeAttribute('data-theme');
  };
  let chosen = store.get('ui-parts-theme');
  if (!['light', 'dark', 'system'].includes(chosen)) chosen = 'light';
  const showTheme = () => picks.forEach(p => { p.checked = p.value === chosen; });
  if (chosen !== 'system') setTheme(chosen);
  showTheme();
  picks.forEach(p => p.addEventListener('change', () => {
    chosen = p.value;
    setTheme(chosen);
    store.set('ui-parts-theme', chosen);
  }));
  /* A part or the host may also change the theme */
  new MutationObserver(() => {
    const now = root.getAttribute('data-theme');
    /* Until someone touches the page, only the host can have changed it. Keep our choice. */
    if (chosen !== 'system' && now !== chosen && navigator.userActivation && !navigator.userActivation.hasBeenActive) return setTheme(chosen);
    if (chosen !== 'system' && now !== chosen) { chosen = now === 'light' || now === 'dark' ? now : 'system'; showTheme(); }
    else if (chosen === 'system' && now && now !== host) { chosen = now; showTheme(); }
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* Slow motion. New animations appear at any time, so while it is on every frame looks for them. */
  const rates = new WeakMap();
  let speed = 1, sweeping = 0;
  const sweep = () => {
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue;
      if (!rates.has(a)) rates.set(a, a.playbackRate);
      const want = rates.get(a) * speed;
      if (a.playbackRate !== want) a.playbackRate = want;
    }
    sweeping = speed === 1 ? 0 : requestAnimationFrame(sweep);
  };
  $('[data-speed]').addEventListener('change', e => {
    speed = Number(e.target.value);
    cancelAnimationFrame(sweeping);
    sweep();
  });

  /* Stages rest while they are off screen */
  const seen = new IntersectionObserver(list => list.forEach(e => e.target.toggleAttribute('data-paused', !e.isIntersecting)), { rootMargin: '80px' });
  $$('[data-stage]').forEach(s => { s.setAttribute('data-paused', ''); seen.observe(s); });

  /* Bar */
  const bar = $('[data-bar]'), nav = $('.sh-bar__links'), tools = $('.sh-bar__tools');
  const phone = matchMedia('(max-width: 640px)');
  const measure = () => {
    root.style.setProperty('--sh-tools', tools.offsetHeight + 8 + 'px');
    root.style.setProperty('--sh-bar', (phone.matches ? nav.offsetHeight + 16 : bar.offsetHeight) + 'px');
  };
  new ResizeObserver(measure).observe(bar);
  measure();
  const links = new Map($$('a', nav).map(a => [a.hash.slice(1), a]));
  const mark = new IntersectionObserver(list => list.forEach(e => {
    const a = links.get(e.target.id);
    if (!a) return;
    if (!e.isIntersecting) return a.removeAttribute('aria-current');
    links.forEach(l => l.removeAttribute('aria-current'));
    a.setAttribute('aria-current', 'true');
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2;
  }), { rootMargin: '-35% 0px -64% 0px' });
  $$('[data-band]').forEach(b => mark.observe(b));

  /* Code fold. One panel, placed under the row its part sits in. */
  const data = JSON.parse($('#sh-data').textContent);
  const fold = $('#sh-fold'), tabs = $('.sh-tabs', fold), view = $('.sh-fold__code', fold), codeEl = $('code', view), msg = $('.sh-fold__msg', fold);
  const one = $('[data-copy=one]', fold), all = $('[data-copy=all]', fold);
  let open = null, tab = 'CSS', texts = {}, timer = 0;
  const cut = (d, k) => d.spans[k] ? d.src.slice(...d.spans[k]) : '';
  const place = () => {
    if (!open) return;
    const parts = $$('.sh-part:not([hidden])', open.parentNode), top = open.offsetTop;
    const last = parts.filter(p => Math.abs(p.offsetTop - top) < 4).pop() || open;
    if (last.nextElementSibling !== fold) last.after(fold);
  };
  const paint = name => {
    tab = name;
    $$('button', tabs).forEach(b => {
      const on = b.textContent === name;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      if (on) view.setAttribute('aria-labelledby', b.id);
    });
    codeEl.replaceChildren(...texts[name].split(/(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)/).map((s, i) => {
      if (!(i % 2)) return document.createTextNode(s);
      const c = document.createElement('i');
      c.textContent = s;
      return c;
    }));
    view.scrollTop = 0;
    one.textContent = 'Copy ' + name;
    msg.textContent = '';
  };
  const shut = back => {
    if (!open) return;
    const b = $('.sh-code-btn', open);
    b.setAttribute('aria-expanded', 'false');
    b.removeAttribute('aria-controls');
    open.removeAttribute('data-open');
    open = null;
    fold.hidden = true;
    document.body.append(fold);
    if (back) b.focus({ preventScroll: true });
  };
  const show = part => {
    shut();
    open = part;
    const d = data[part.dataset.part], b = $('.sh-code-btn', part);
    texts = { CSS: cut(d, 'css'), HTML: cut(d, 'html'), JS: cut(d, 'js'), Tokens: d.tokens };
    b.setAttribute('aria-expanded', 'true');
    b.setAttribute('aria-controls', 'sh-fold');
    part.setAttribute('data-open', '');
    fold.setAttribute('aria-label', 'Code for ' + d.title);
    tabs.replaceChildren(...Object.keys(texts).filter(k => texts[k]).map(k => {
      const t = document.createElement('button');
      Object.assign(t, { type: 'button', textContent: k, id: 'sh-tab-' + k.toLowerCase() });
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', 'sh-code-view');
      return t;
    }));
    fold.hidden = false;
    paint(texts[tab] ? tab : 'CSS');
    place();
    $('[aria-selected=true]', tabs).focus({ preventScroll: true });
    fold.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.sh-code-btn');
    if (!b) return;
    const part = b.closest('.sh-part');
    part === open ? shut(true) : show(part);
  });
  /* The pieces on the first screen are parts too. Their link goes to the part and opens its code. */
  $$('[data-code]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (find.value) { find.value = ''; filter(); }
    const part = $('#part-' + a.dataset.code);
    show(part);
    part.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  }));
  tabs.addEventListener('click', e => { if (e.target.role === 'tab' || e.target.getAttribute('role') === 'tab') paint(e.target.textContent); });
  tabs.addEventListener('keydown', e => {
    const list = $$('button', tabs), i = list.indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (to === undefined || i < 0) return;
    e.preventDefault();
    const t = list[(to + list.length) % list.length];
    paint(t.textContent);
    t.focus();
  });
  fold.addEventListener('keydown', e => { if (e.key === 'Escape') shut(true); });
  $('[data-close]', fold).addEventListener('click', () => shut(true));
  const copied = async (btn, text, name) => {
    const ok = await copyText(text), was = btn === one ? 'Copy ' + tab : 'Copy all with tokens';
    if (ok) {
      btn.textContent = 'Copied';
      clearTimeout(timer);
      timer = setTimeout(() => { one.textContent = 'Copy ' + tab; all.textContent = 'Copy all with tokens'; }, 1600);
      msg.textContent = '';
      return;
    }
    /* The browser refused, so select the text for a manual copy */
    if (btn === all) codeEl.textContent = text;
    getSelection().selectAllChildren(codeEl);
    btn.textContent = was;
    msg.textContent = 'The browser blocked copying. ' + name + ' is selected, press Ctrl C or Command C.';
  };
  one.addEventListener('click', () => copied(one, texts[tab], 'The ' + tab));
  all.addEventListener('click', () => {
    const d = data[open.dataset.part];
    copied(all, (d.tokens ? '<style>\n' + d.tokens + '\n</style>\n' : '') + d.src, 'Everything');
  });
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; place(); } });

  /* Filter */
  const find = $('[data-find]'), found = $('[data-found]'), none = $('[data-none]'), main = $('#parts');
  const parts = $$('.sh-part');
  const filter = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    shut();
    let n = 0;
    parts.forEach(p => { p.hidden = !words.every(w => p.dataset.words.includes(w)); n += !p.hidden; });
    $$('.sh-band').forEach(b => { b.hidden = !$('.sh-part:not([hidden])', b); });
    found.hidden = !words.length || !n;
    found.textContent = words.length ? n + (n === 1 ? ' part matches' : ' parts match') : '';
    none.hidden = n > 0;
    if (words.length) {
      const y = main.getBoundingClientRect().top + scrollY - bar.offsetHeight;
      if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: 'instant' });
    }
  };
  find.addEventListener('input', filter);
  $('[data-clear]').addEventListener('click', () => { find.value = ''; filter(); find.focus(); });
})();
