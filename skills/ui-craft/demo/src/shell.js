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

  /* The spring panel */
  const rig = Object.fromEntries($$('[data-rig]').map(n => [n.dataset.rig, n]));
  const REST = 113, NIB = 398, PULL = 62, STEP = 1 / 240;
  const s = { x: 0, v: 0, mode: 'still', t: 0, paper: 0, from: 0, hold: 0 };
  let k = 200, c = 8, trace = [], frame = 0, last = 0, again = 0;
  const knobs = {};
  /* Paper speed and the left edge of what is visible. A narrow window crops the chart. */
  const box = $('.sh-window');
  let PX = 170, edge = 0;
  const fit = () => {
    edge = Math.max(0, 620 - 270 * box.clientWidth / box.clientHeight);
    PX = edge > 40 ? 100 : 170;
  };

  const coil = bottom => {
    const top = 14, turns = 6, r = 23, h = (bottom - top) / turns;
    let f = '', b = '';
    for (let i = 0; i < turns; i++) {
      const y = top + i * h;
      f += `M${525 - r} ${(y + h * .1).toFixed(1)}C${525 - r} ${(y + h * .55).toFixed(1)} ${525 + r} ${(y + h * .45).toFixed(1)} ${525 + r} ${(y + h * .8).toFixed(1)}`;
      if (i < turns - 1) b += `M${525 + r} ${(y + h * .8).toFixed(1)}C${525 + r} ${(y + h).toFixed(1)} ${525 - r} ${(y + h * .9).toFixed(1)} ${525 - r} ${(y + h * 1.1).toFixed(1)}`;
    }
    rig.front.setAttribute('d', f);
    rig.back.setAttribute('d', b);
  };
  const draw = () => {
    const y = REST + s.x;
    rig.weight.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
    rig.shade.setAttribute('cy', (y + 48).toFixed(1));
    coil(y + 4);
    rig.paper.setAttribute('transform', `translate(${(-(s.paper % 80)).toFixed(2)} 0)`);
    while (trace.length > 2 && s.paper - trace[1][0] > NIB + 20) trace.shift();
    rig.trace.setAttribute('d', trace.length ? 'M' + trace.map(p => (NIB - s.paper + p[0]).toFixed(1) + ' ' + (REST + 34 + p[1]).toFixed(1)).join('L') : '');
  };
  const record = dt => { s.paper += dt * PX; trace.push([s.paper, s.x]); };
  const physics = dt => {
    for (let t = dt; t > 0; t -= STEP) {
      const h = Math.min(t, STEP);
      s.v += (-k * s.x - c * s.v) * h;
      s.x += s.v * h;
    }
  };
  const settled = () => Math.abs(s.x) < .25 && Math.abs(s.v) < 3;
  const tick = now => {
    const dt = Math.min((now - last) / 1000, .034);
    last = now;
    if (s.mode === 'pull') {
      s.t = Math.min(1, s.t + dt / .24);
      s.x = s.from + (PULL - s.from) * (1 - (1 - s.t) ** 3);
      if (s.t === 1) { s.mode = 'free'; s.v = 0; rig.pull.removeAttribute('data-down'); }
    } else if (s.mode === 'free') {
      physics(dt);
      if (settled()) { s.x = s.v = 0; s.mode = 'tail'; s.hold = .35; }
    } else if (s.mode === 'tail') {
      s.hold -= dt;
      if (s.hold <= 0) s.mode = 'still';
    }
    record(dt);
    draw();
    if (s.mode === 'still') { frame = 0; if (rig.repeat.checked && onScreen) again = setTimeout(pull, 500); }
    else frame = requestAnimationFrame(tick);
  };
  const run = () => { clearTimeout(again); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  /* A finished chart, with no movement: used at load and for reduced motion */
  const chart = () => {
    trace = []; s.paper = 0; s.x = PULL; s.v = 0;
    for (let t = 0; t < .16; t += 1 / 60) record(1 / 60);
    let n = 0;
    while (!settled() && n++ < 400) { physics(1 / 60); record(1 / 60); }
    s.x = s.v = 0;
    const need = NIB - edge - (edge ? 20 : 90) - s.paper;
    for (let t = 0; t < Math.max(.1, need / PX); t += 1 / 60) record(1 / 60);
    s.mode = 'still';
    draw();
  };
  const pull = () => {
    if (calm.matches) return chart();
    Object.assign(s, { mode: 'pull', t: 0, from: s.x });
    rig.pull.setAttribute('data-down', '');
    run();
  };
  rig.pull.addEventListener('click', pull);

  /* The same spring as a CSS easing, from 0 to 1 */
  const solve = () => {
    let x = -1, v = 0, t = 0, peak = 0, end = 0;
    const pts = [0];
    while (t < 6) {
      v += (-k * x - c * v) * STEP; x += v * STEP; t += STEP;
      pts.push(x + 1);
      peak = Math.max(peak, x);
      if (Math.abs(x) > .005) end = t;
    }
    end = Math.max(end, .05);
    const n = Math.min(48, Math.max(14, Math.round(end * 26)));
    const list = Array.from({ length: n + 1 }, (_, i) => i === n ? '1' : String(+pts[Math.round(i / n * end / STEP)].toFixed(3)));
    return { end, peak, css: `transition: transform ${Math.round(end * 1000)}ms linear(${list.join(', ')});` };
  };
  let spring;
  const tune = () => {
    k = 40 * (700 / 40) ** (knobs.k.value / 100);
    /* Damping as a share of critical, so the knob feels the same at every stiffness */
    c = 2 * Math.sqrt(k) * (.05 + (knobs.c.value / 100) ** 1.2 * .95);
    spring = solve();
    rig.time.textContent = spring.end.toFixed(2) + ' s';
    rig.over.textContent = Math.round(spring.peak * 100) + '%';
    if (!rig.css.hidden) rig.css.value = spring.css;
  };
  const NS = 'http://www.w3.org/2000/svg';
  $$('[data-knob]').forEach(el => {
    const input = $('input', el), scale = $('svg', el), cap = $('.sh-knob__cap', el);
    knobs[el.dataset.knob] = input;
    const ticks = Array.from({ length: 21 }, (_, i) => {
      const p = document.createElementNS(NS, 'path'), a = (-135 + i * 13.5) * Math.PI / 180, r = i % 5 ? 53 : 56;
      p.setAttribute('d', `M${60 + Math.sin(a) * 47} ${60 - Math.cos(a) * 47}L${60 + Math.sin(a) * r} ${60 - Math.cos(a) * r}`);
      scale.append(p);
      return p;
    });
    const show = () => {
      cap.style.setProperty('--turn', -135 + input.value * 2.7 + 'deg');
      ticks.forEach((t, i) => t.toggleAttribute('data-on', i * 5 <= input.value));
      input.setAttribute('aria-valuetext', input.value + ' percent');
    };
    input.addEventListener('input', () => { show(); tune(); });
    input.addEventListener('change', pull);
    let grab = null;
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.setAttribute('data-held', '');
      input.focus({ preventScroll: true, focusVisible: false });
      grab = { x: e.clientX, y: e.clientY, v: +input.value };
    });
    el.addEventListener('pointermove', e => {
      if (!grab) return;
      input.value = grab.v + (grab.y - e.clientY + e.clientX - grab.x) * .6;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const drop = () => {
      if (!grab) return;
      const moved = +input.value !== grab.v;
      grab = null;
      el.removeAttribute('data-held');
      if (moved) pull();
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    show();
  });

  let hand = null;
  rig.weight.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    rig.weight.setPointerCapture(e.pointerId);
    hand = { y: e.clientY, x: s.x, z: 270 / $('.sh-window').clientHeight };
    s.mode = 'held';
    if (!calm.matches) run();
  });
  rig.weight.addEventListener('pointermove', e => {
    if (!hand) return;
    s.x = Math.max(-66, Math.min(82, hand.x + (e.clientY - hand.y) * hand.z));
    if (calm.matches) draw();
  });
  const letGo = () => {
    if (!hand) return;
    hand = null;
    if (calm.matches) return chart();
    s.v = 0; s.mode = 'free';
  };
  rig.weight.addEventListener('pointerup', letGo);
  rig.weight.addEventListener('pointercancel', letGo);

  let onScreen = true;
  rig.repeat.addEventListener('change', () => {
    clearTimeout(again);
    if (rig.repeat.checked && !frame) pull();
  });
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (!onScreen) clearTimeout(again);
    else if (rig.repeat.checked && !frame) pull();
  }).observe(rig.weight.ownerSVGElement);

  const label = $('.sh-key__cap', rig.copy);
  rig.copy.addEventListener('click', async () => {
    if (await copyText(spring.css)) {
      label.textContent = 'Copied';
      rig.say.textContent = 'Copied the spring as CSS';
      setTimeout(() => { label.textContent = 'Copy as CSS'; }, 1600);
      return;
    }
    rig.css.hidden = false;
    rig.css.value = spring.css;
    rig.css.focus();
    rig.css.select();
    rig.say.textContent = 'The browser blocked copying. The CSS is selected below.';
  });

  fit();
  tune();
  chart();
  new ResizeObserver(() => { const was = PX; fit(); if (PX !== was && s.mode === 'still') chart(); }).observe(box);
})();
