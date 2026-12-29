/* The phone and the native parts that several screens share. */
const phones = [];
const statusIcons = `<svg class="sig" viewBox="0 0 58 14" aria-hidden="true"><path d="M1 9.5h3V13H1zM5.7 7h3v6h-3zM10.4 4h3v9h-3zM15.1 1h3v12h-3z"/><path class="ln" d="M23.5 5.2a8 8 0 0 1 10.5 0M25.8 8.2a4.6 4.6 0 0 1 5.9 0"/><circle cx="28.750" cy="11.4" r="1.5"/><rect class="ln" x="39.7" y="2.2" width="14.6" height="9.6" rx="2.8"/><rect x="41.5" y="4" width="9" height="6" rx="1.2"/><path d="M55.7 5.5v3a1.7 1.7 0 0 0 0-3z"/></svg>`;
const FRAME = `<div class="phone"><i class="key key-a"></i><i class="key key-b"></i><i class="key key-c"></i>
<svg class="hum hum-l" viewBox="0 0 10 70" aria-hidden="true"><path d="M8 18q-5 17 0 34M4 8q-6 27 0 54"/></svg><svg class="hum hum-r" viewBox="0 0 10 70" aria-hidden="true"><path d="M2 18q5 17 0 34M6 8q6 27 0 54"/></svg>
<div class="bezel"><div class="screen"><div class="view"></div><div class="kb"></div><div class="layer"></div>
<div class="status"><span class="clock">10:24</span><span class="chip-slot"></span>${statusIcons}</div><div class="isle"><div class="isle-in"></div></div>
<i class="home"></i><div class="safe" aria-hidden="true"><i class="safe-t"></i><i class="safe-b"></i><i class="safe-s"></i><i class="safe-e"></i></div><i class="finger"></i></div></div></div>`;

class Phone {
  constructor(host, def) {
    this.def = def; this.slug = def.slug; this.timers = new Set(); this.layers = [];
    host.append(make(FRAME)); this.el = host.lastElementChild; this.el.dataset.slug = def.slug;
    this.screen = this.$('.screen'); this.view = this.$('.view'); this.layer = this.$('.layer'); this.isle = this.$('.isle');
    this.finger = new Finger(this);
    this.screen.addEventListener('pointerdown', e => { if (e.isTrusted) this.finger.stop(); ripple(e); }, true);
    this.screen.addEventListener('keydown', e => { if (e.isTrusted) this.finger.stop(); });
    phones.push(this); this.render();
  }
  $(s) { return $(s, this.el); }
  $$(s) { return $$(s, this.el); }
  later(fn, ms) { const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms); this.timers.add(id); return id; }
  drop(id) { clearTimeout(id); this.timers.delete(id); }
  every() { this.timers.forEach(clearTimeout); this.timers.clear(); }
  render() {
    this.finger.stop(); this.every(); this.layers = []; this.layer.innerHTML = ''; this.$$('.toast').forEach(n => n.remove()); this.toast = null; this.chip = null;
    this.view = this.view.cloneNode(false); this.$('.view').replaceWith(this.view); this.view.inert = false; this.view.removeAttribute('style'); this.view.className = 'view';
    this.$('.chip-slot').innerHTML = ''; this.$('.isle-in').innerHTML = ''; this.isle.removeAttribute('style'); this.isle.className = 'isle';
    const kb = this.$('.kb'); kb.replaceWith(make('<div class="kb"></div>')); this.kb = null;
    this.screen.dir = rtl() ? 'rtl' : 'ltr'; this.screen.lang = S.lang; this.screen.style.removeProperty('--kb'); delete this.el.dataset.bar;
    this.def.setup(this);
  }
  get size() { return { w: this.screen.clientWidth, h: this.screen.clientHeight }; }
}

/* Android answers a press with a wave that starts under the finger. */
function ripple(e) {
  if (ios() || calm()) return;
  const b = e.target.closest('button,.press');
  if (!b || b.closest('.kb') || b.disabled || b.matches('.grab,[role=switch],.app')) return;
  const r = b.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
  const w = make(`<span class="wave"><i style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${d}px;height:${d}px"></i></span>`);
  b.append(w); w.firstChild.addEventListener('animationend', () => w.remove()); setTimeout(() => w.remove(), 900);
}

function enter(el, frames, ms = 240) {
  if (calm()) frames = [{ opacity: 0 }, { opacity: 1 }], ms = 120;
  return el.animate(frames, { duration: ms, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function leave(el, frames, ms = 150) {
  if (calm()) frames = [{ opacity: 1 }, { opacity: 0 }], ms = 120;
  const a = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' });
  let gone = false; const out = () => { if (!gone) { gone = true; el.remove(); } };
  a.onfinish = out; setTimeout(out, ms + 80);
}

/* ---- Bars, rows and buttons ---- */
const tool = (id, name, label, cls = '') => `<button class="ib ${cls}" data-do="${id}" aria-label="${label}">${icon(name)}</button>`;
const nav = ({ title, back, tools = '', small }) => `<header class="nav ${back ? 'nav-in' : ''} ${small ? 'nav-s' : ''}">${back ? `<button class="ib ib-back" data-do="back" aria-label="${t('Back to', 'חזרה אל')} ${back}">${turn(ios() ? 'back' : 'arrow')}</button>` : ''}<h4 class="nav-t" tabindex="-1">${title}</h4><span class="nav-x">${tools}</span></header>`;
const btn = (id, label, cls = '', ic = '') => `<button class="btn ${cls}" data-do="${id}">${ic ? icon(ic) : ''}<span>${label}</span></button>`;
const switchRow = (id, label, sub, on, dis) => `<button class="row row-sw" role="switch" aria-checked="${!!on}" data-do="${id}" ${dis ? 'disabled' : ''}><span class="row-m"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="knob"><i>${icon('check')}</i></span></button>`;
const segs = (id, items, on, label) => `<div class="segs" role="radiogroup" aria-label="${label}">${items.map(([v, l]) => `<button role="radio" aria-checked="${v === on}" tabindex="${v === on ? 0 : -1}" data-seg="${id}" data-v="${v}">${l}</button>`).join('')}</div>`;
/* Arrow keys inside a group of choices */
function arrows(root) {
  root.addEventListener('keydown', e => {
    const now = e.target.closest('[role=radio]'); if (!now) return;
    const list = $$('[role=radio]', now.parentElement), i = list.indexOf(now);
    const fwd = ['ArrowDown', root.closest('[dir=rtl]') ? 'ArrowLeft' : 'ArrowRight'], bwd = ['ArrowUp', root.closest('[dir=rtl]') ? 'ArrowRight' : 'ArrowLeft'];
    const j = fwd.includes(e.key) ? i + 1 : bwd.includes(e.key) ? i - 1 : -9;
    if (j === -9) return;
    e.preventDefault(); const go = list[(j + list.length) % list.length]; go.click();
    const again = $(`[data-seg="${go.dataset.seg}"][data-v="${go.dataset.v}"]`, root); if (again) again.focus({ preventScroll: true });
  });
}
/* One listener for a screen: data-do names the action. */
const act = (el, map) => el.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && map[b.dataset.do]) map[b.dataset.do](b, e); });

/* ---- Layers: whatever is open owns the keyboard, Escape closes it, focus goes back ---- */
function open(ph, el, { modal = true, esc, label, focus } = {}) {
  const from = document.activeElement, inside = ph.el.contains(from);
  const me = { el, esc };
  if (label) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label); }
  const sync = () => { const top = ph.layers.filter(l => l.modal); ph.view.inert = top.length > 0; ph.layers.forEach(l => { l.el.inert = l.modal && l !== top[top.length - 1]; }); };
  me.modal = modal; ph.layer.append(el); ph.layers.push(me); sync();
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && esc) { e.stopPropagation(); e.preventDefault(); esc(); } });
  if (modal) { const f = focus ? $(focus, el) : $('button,input,textarea', el); if (f && (inside || from === document.body || ph.el.parentElement.contains(from))) f.focus({ preventScroll: true }); }
  me.leave = () => {
    const had = el.contains(document.activeElement) || document.activeElement === document.body;
    ph.layers = ph.layers.filter(l => l !== me); sync(); el.inert = true; me.closed = true;
    if (had && inside && modal) { const back = from.isConnected && from !== document.body ? from : ph.$('.nav-t'); if (back) back.focus({ preventScroll: true }); }
  };
  return me;
}

/* ---- Bottom sheet. Follows the finger, can be caught, settles by speed and place. ---- */
function sheet(ph, { title, html, done, cancel, onDone, onClose, ask, stops, cls = '', focus, big: tall }) {
  const H = ph.size.h, room = H - (ios() ? 56 : 46);
  const el = make(`<div class="over ${cls}"><div class="scrim"></div><section class="sheet ${stops ? 'has-stops' : ''}"><header class="sheet-h">${stops || !ios() || cls.includes('grabby') ? `<button class="grab" ${stops ? `aria-label="${t('Change height', 'שינוי גובה')}"` : 'tabindex="-1" aria-hidden="true"'}><i></i></button>` : ''}
    <div class="sheet-r">${ios() && cancel ? `<button class="txt" data-do="no">${cancel}</button>` : ''}${title ? `<h4>${title}</h4>` : ''}${ios() && done ? `<button class="txt txt-b" data-do="ok">${done}</button>` : ''}${stops ? tool('no', 'x', t('Close', 'סגירה'), 'ib-soft') : ''}</div></header>
    <div class="sheet-b">${html}</div>${!ios() && (cancel || done) ? `<footer class="sheet-f">${cancel ? `<button class="btn btn-text" data-do="no"><span>${cancel}</span></button>` : ''}${done ? `<button class="btn btn-main" data-do="ok"><span>${done}</span></button>` : ''}</footer>` : ''}</section></div>`);
  const box = $('.sheet', el), shade = $('.scrim', el);
  let gone = false;
  const me = open(ph, el, { esc: () => tryClose(), label: title || t('Choices', 'אפשרויות'), focus });
  box.style.setProperty('--room', room + 'px'); if (stops || tall) box.style.height = room + 'px';
  const full = box.offsetHeight, points = stops ? [0, full - Math.round(H * stops[0])] : [0];
  const y = new Spring(full + 12, v => {
    box.style.transform = `translateY(${v}px)`; shade.style.opacity = clamp(1 - (v - points[points.length - 1]) / (full - points[points.length - 1]), 0, 1);
    if (ios()) { const p = stops ? clamp(v / points[1], 0, 1) : 1, m = 7 * p; box.style.clipPath = `inset(0 ${m}px ${Math.max(0, v) + m - (v < 0 ? -v : 0)}px ${m}px round ${34 + 2 * p}px ${34 + 2 * p}px ${40 * p}px ${40 * p}px)`; }
  }, { k: 340, c: 33 });
  const shut = v => { if (gone) return; gone = true; me.leave(); y.to(full + 12, { v, k: 420, c: 42, done: () => el.remove() }); if (calm()) leave(el, []); if (onClose) onClose(); };
  function tryClose(v) { if (ask && ask()) { y.to(points[0]); ask(true, () => shut()); return; } shut(v); }
  if (calm()) { y.set(points[points.length - 1]); enter(el, []); } else y.to(points[points.length - 1]);
  let from = 0;
  drag($('.sheet-h', el), {
    axis: 'y', slop: 4,
    grab: () => { const m = y.moving && !gone; if (m) { y.stop(); from = y.x; } return m; },
    begin: () => { from = y.x; y.stop(); },
    move: d => { const v = from + d; y.set(v < 0 ? rubber(v, 90) : v); },
    end: (d, v) => {
      const aim = y.x + v * .16, all = [...points, full];
      const best = all.reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));
      if (best === full) tryClose(v); else y.to(best, { v });
    },
  });
  shade.addEventListener('click', () => tryClose());
  act(el, { no: () => tryClose(), ok: b => { if (onDone && onDone(el, b) === false) return; shut(); } });
  const g = $('.grab', el);
  if (g && stops) g.addEventListener('click', () => { const up = y.goal !== 0; y.to(up ? 0 : points[1]); g.setAttribute('aria-expanded', up); });
  return { el, box, y, shut, tryClose, points, full, get gone() { return gone; } };
}

/* ---- Alert ---- */
function alertBox(ph, { title, text, buttons, tag, onClose }) {
  const stack = buttons.length > 2 || big();
  const el = make(`<div class="over over-mid"><div class="scrim"></div><section class="alert ${stack ? 'is-stack' : ''}">${tag ? `<em>${tag}</em>` : ''}<h4>${title}</h4>${text ? `<p>${text}</p>` : ''}<div class="alert-b">${buttons.map((b, i) => `<button data-i="${i}" class="${b.kind || ''}">${b.label}</button>`).join('')}</div></section></div>`);
  const me = open(ph, el, { esc: () => shut(), label: title });
  $('section', el).setAttribute('role', 'alertdialog');
  enter($('.scrim', el), [{ opacity: 0 }, { opacity: 1 }], 200);
  enter($('.alert', el), [{ opacity: 0, transform: ios() ? 'scale(1.12)' : 'translateY(-18px) scale(.96)' }, { opacity: 1, transform: 'none' }], 260);
  function shut(b) { if (me.closed) return; me.leave(); leave(el, [{ opacity: 1 }, { opacity: 0 }]); if (b && b.fn) b.fn(); if (onClose) onClose(b); }
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) shut(buttons[b.dataset.i]); });
  return { el, shut };
}

/* ---- Small menu that grows from its button ---- */
function menu(ph, from, items) {
  const el = make(`<div class="over over-menu"><div class="catch"></div><div class="menu" role="menu">${items.map((m, i) => `<button role="menuitem" data-i="${i}" class="${m.kind || ''}">${ios() ? `<span>${m.label}</span>${icon(m.icon)}` : `${icon(m.icon)}<span>${m.label}</span>`}</button>`).join('')}</div></div>`);
  const me = open(ph, el, { esc: () => shut() }), box = $('.menu', el);
  const a = from.getBoundingClientRect(), r = ph.screen.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
  const start = (a.left + a.right) / 2 - r.left < r.width / 2;
  const x = clamp(start ? a.left - r.left : a.right - r.left - w, 10, r.width - w - 10);
  let y = a.bottom - r.top + 4; const flip = y + h > r.height - 40; if (flip) y = Math.max(50, a.top - r.top - h - 4);
  box.style.left = x + 'px'; box.style.top = y + 'px'; box.style.transformOrigin = `${start ? 'left' : 'right'} ${flip ? 'bottom' : 'top'}`;
  enter(box, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], 200);
  function shut(i) { if (me.closed) return; me.leave(); leave(el, [{ opacity: 1 }, { opacity: 0 }], 120); if (i !== undefined) items[i].fn(); }
  $('.catch', el).addEventListener('click', () => shut());
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) shut(+b.dataset.i); });
  el.addEventListener('keydown', e => { const all = $$('[data-i]', el), i = all.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus({ preventScroll: true }); } });
}

/* ---- Short message with one action. Waits while someone is on it. ---- */
function toast(ph, { text, label, fn, ms = 6000, onGone }) {
  if (ph.toast) ph.toast.shut(true);
  const el = make(`<div class="toast"><span>${text}</span>${label ? `<button data-do="undo">${label}</button>` : ''}</div>`);
  ph.screen.append(el); let timer = 0, over = false;
  const me = { el, shut(now) { if (over) return; over = true; ph.drop(timer); if (ph.toast === me) ph.toast = null; if (now) el.remove(); else leave(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], 170); if (onGone) onGone(); } };
  const arm = () => { ph.drop(timer); timer = ph.later(() => me.shut(), ms); };
  ['pointerenter', 'focusin'].forEach(n => el.addEventListener(n, () => ph.drop(timer)));
  ['pointerleave', 'focusout'].forEach(n => el.addEventListener(n, arm));
  act(el, { undo: () => { me.shut(); fn(); const n = ph.$('.nav-t'); if (n && !ph.view.contains(document.activeElement)) n.focus({ preventScroll: true }); } });
  enter(el, [{ opacity: 0, transform: ios() ? 'translateY(20px) scale(.94)' : 'translateY(30px)' }, { opacity: 1, transform: 'none' }], 280);
  ph.toast = me; arm(); say(text + (label ? '. ' + label : '')); return me;
}

/* ---- A row that slides. iPhone uncovers buttons, Android throws the whole row away. ---- */
function swipeRow(ph, li, { more, del, water }) {
  const front = $('.front', li), acts = $('.acts', li), W = big() ? 168 : 148, dirn = side();
  acts.innerHTML = ios()
    ? `<button class="act-more" tabindex="-1">${icon('more')}<span>${t('More', 'עוד')}</span></button><button class="act-del" tabindex="-1">${icon('trash')}<span>${t('Delete', 'מחיקה')}</span></button>`
    : `<span class="throw">${icon('trash')}</span>`;
  acts.setAttribute('aria-hidden', 'true');
  let from = 0, armed = false;
  const x = new Spring(0, v => {
    front.style.transform = v ? `translateX(${v}px)` : ''; const open = Math.abs(v);
    acts.style.visibility = open > .5 ? 'visible' : 'hidden';
    if (ios()) acts.style.width = Math.max(0, open) + 'px';
    li.classList.toggle('is-open', open > .5); acts.dataset.side = v * dirn > 0 ? 'start' : 'end';
  }, { k: 420, c: 36 });
  const w = () => li.clientWidth;
  const remove = v => {
    li.classList.add('is-going'); buzz(ph, 'tap');
    x.to((x.x * dirn > 0 ? 1 : -1) * dirn * w(), { v, k: 520, c: 46 });
    del(() => collapse(li));
  };
  li.shut = () => x.to(0);
  drag(front, {
    grab: () => { $$('.sw', li.parentElement).forEach(o => o !== li && o.shut && o.shut()); const m = x.moving; if (m) { x.stop(); from = x.x; } return m; },
    can: d => !li.classList.contains('is-going') && (!ios() || d * dirn < 0 || x.x !== 0),
    begin: () => { from = x.x; x.stop(); armed = false; },
    move: d => {
      let v = (from + d) * dirn; if (ios() && v > 0) v = rubber(v, 40); x.set(v * dirn);
      const now = Math.abs(v) > w() * (ios() ? .68 : .42); if (now !== armed) { armed = now; li.classList.toggle('is-armed', now); buzz(ph, 'tick'); }
    },
    end: (d, v, off) => {
      li.classList.remove('is-armed'); const u = x.x * dirn, s = v * dirn;
      if (!off && armed) return remove(v);
      if (!ios()) return !off && Math.abs(s) > 900 && Math.sign(s) === Math.sign(u) && Math.abs(u) > 40 ? remove(v) : x.to(0, { v });
      x.to(u + s * .15 < -W / 2 ? -W * dirn : 0, { v });
    },
  });
  if (ios()) { $('.act-del', acts).onclick = () => remove(0); $('.act-more', acts).onclick = e => { more(e.currentTarget); x.to(0); }; }
  li.removeNow = () => { x.to(-dirn * w(), { k: 520, c: 46 }); li.classList.add('is-going'); del(() => collapse(li)); };
  li.peek = () => x.to(-W * dirn);
}
/* layout: the rows below have to close the gap, so this one height is animated */
function collapse(li, done) {
  const h = li.offsetHeight; li.style.overflow = 'hidden';
  const end = () => { li.remove(); if (done) done(); };
  if (calm()) return end();
  const a = li.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: .4 }], { duration: 240, delay: 110, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
  let once = false; const fin = () => { if (!once) { once = true; end(); } }; a.onfinish = fin; setTimeout(fin, 450);
}
function expand(li) { if (calm()) return enter(li, []); const h = li.offsetHeight; li.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }); }

/* ---- Tab bar ---- */
const tabBar = (tabs, on) => `<nav class="tabs" aria-label="${t('Sections', 'אזורים')}"><i class="tabs-on"></i>${tabs.map(b => `<button data-tab="${b.id}" ${b.id === on ? 'aria-current="page"' : ''}><span class="tab-i">${icon(b.icon)}${b.badge ? `<em aria-label="${b.badge} ${t('new', 'חדשים')}">${b.badge}</em>` : ''}</span><span class="tab-l">${b.label}</span></button>`).join('')}</nav>`;
function tabs(ph, go) {
  const bar = ph.$('.tabs'), mark = $('.tabs-on', bar); let x = null, w = null;
  const place = jump => {
    const b = $('[aria-current]', bar), i = ios() ? b : $('.tab-i', b), r = i.getBoundingClientRect(), o = bar.getBoundingClientRect();
    const l = r.left - o.left, top = r.top - o.top; mark.style.height = r.height + 'px'; mark.style.top = top + 'px'; mark.style.width = r.width + 'px';
    if (!x) x = new Spring(l, v => { const pull = Math.min(.18, Math.abs(x ? x.v : 0) / 4000); mark.style.transform = `translateX(${v}px) scale(${1 + pull}, ${1 - pull * .5})`; }, { k: 420, c: 34 });
    if (jump || !ios()) { x.set(l); if (!jump) enter(mark, [{ transform: `translateX(${l}px) scaleX(.4)`, opacity: .4 }, { transform: `translateX(${l}px)`, opacity: 1 }], 260); } else x.to(l);
  };
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return; const same = b.hasAttribute('aria-current');
    $$('[data-tab]', bar).forEach(o => o.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); if (!same) place(); go(b.dataset.tab, same);
  });
  place(true); return place;
}

/* ---- Drawn keyboard ---- */
const KEYS = {
  en: ['qwertyuiop', 'asdfghjkl', '^zxcvbnm<', '#, .>'], he: ['קראטוןםפ<', 'שדגכעיחלךף', 'זסבהנמצתץ', '#, .>'],
  sym: ['1234567890', '-/:()&@"', "=.,?!'+<", '#, .>'], num: ['123', '456', '789', '.0<'], code: ['123', '456', '789', '_0<'],
};
function keyboard(ph) {
  const box = ph.$('.kb'); let input = null, opt = {}, cap = false, sym = false, off = 0;
  const y = new Spring(1, v => { box.style.transform = `translateY(${v * 101}%)`; box.style.visibility = v > .995 ? 'hidden' : 'visible'; ph.screen.style.setProperty('--kb', `${Math.max(0, (1 - v)) * (box.offsetHeight || 0)}px`); }, { k: 330, c: 35 });
  const layout = () => (opt.type !== 'text' ? opt.type : sym ? 'sym' : S.lang);
  const draw = () => {
    const l = layout(), pad = l === 'num' || l === 'code';
    box.className = `kb ${pad ? 'kb-pad' : ''}`; box.dir = pad ? 'ltr' : S.lang === 'he' && !sym ? 'rtl' : 'ltr';
    const one = c => {
      if (c === '<') return `<button tabindex="-1" class="k k-w" data-k="del">${icon('erase')}</button>`;
      if (c === '^') return `<button tabindex="-1" class="k k-w ${cap ? 'is-cap' : ''}" data-k="cap"><svg class="i" viewBox="0 0 24 24"><path class="f" d="m12 4 8 8.5h-4V19H8v-6.500H4Z"/></svg></button>`;
      if (c === '#') return `<button tabindex="-1" class="k k-w" data-k="sym">${sym ? (S.lang === 'he' ? 'אבג' : 'ABC') : '123'}</button>`;
      if (c === '>') return `<button tabindex="-1" class="k k-ret" data-k="ret">${opt.ret}</button>`;
      if (c === ' ') return `<button tabindex="-1" class="k k-sp" data-k=" ">${t('space', 'רווח')}</button>`;
      if (c === '_') return '<span class="k k-no"></span>';
      return `<button tabindex="-1" class="k" data-k="${cap ? c.toUpperCase() : c}">${cap ? c.toUpperCase() : c}</button>`;
    };
    /* the letters of a Hebrew keyboard run left to right, as printed on a real one */
    const row = r => { const list = [...r].map(one); return `<div class="kr" ${S.lang === 'he' && !pad && !sym ? 'dir="ltr"' : ''}>${list.join('')}</div>`; };
    box.innerHTML = `${opt.hint ? `<div class="kb-hint">${opt.hint}</div>` : ''}${pad && opt.ret ? `<div class="kb-bar"><button tabindex="-1" class="txt txt-b" data-k="ret">${opt.ret}</button></div>` : ''}<div class="keys" aria-hidden="true">${KEYS[l].map(row).join('')}</div>`;
  };
  box.addEventListener('mousedown', e => e.preventDefault());
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b || !input) return; const k = b.dataset.k;
    if (k === 'ret') return opt.onRet && opt.onRet();
    if (k === 'cap') { cap = !cap; return draw(); }
    if (k === 'sym') { sym = !sym; return draw(); }
    const s = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? s;
    if (k === 'del') { if (s === z && s > 0) input.setRangeText('', s - 1, s, 'end'); else input.setRangeText('', s, z, 'end'); }
    else { if (input.maxLength > 0 && input.value.length - (z - s) >= input.maxLength) return; input.setRangeText(k, s, z, 'end'); }
    input.dispatchEvent(new Event('input', { bubbles: true })); if (cap && k !== 'del') { cap = false; draw(); }
  });
  const me = {
    get up() { return y.goal === 0; }, box,
    show(el, o) { clearTimeout(off); input = el; opt = { type: 'text', ret: t('Done', 'סיום'), ...o }; sym = false; cap = opt.type === 'text' && S.lang === 'en' && !el.value; draw(); y.to(0); },
    hide() { y.to(1); input = null; },
    /* Fields that open this keyboard. inputmode none keeps the real one away while the drawn one is up. */
    bind(el, o) {
      el.setAttribute('inputmode', 'none');
      el.addEventListener('focus', () => { me.show(el, o()); });
      el.addEventListener('blur', () => { off = setTimeout(() => { if (document.hasFocus() && !(document.activeElement && document.activeElement.dataset.kb !== undefined && ph.el.contains(document.activeElement))) me.hide(); }, 60); });
      el.dataset.kb = ''; el.addEventListener('keydown', e => { if (e.key === 'Enter' && opt.onRet) { e.preventDefault(); opt.onRet(); } if (e.key === 'Escape' && !el.closest('.over')) el.blur(); });
    },
  };
  ph.kb = me; return me;
}
/* Scrolls only inside the phone and never moves the page */
function reveal(el, gap = 14) {
  const box = el.closest('.body,.sheet-b'); if (!box) return;
  const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), bottom = b.bottom - parseFloat(getComputedStyle(box).paddingBottom || 0);
  if (a.bottom + gap > bottom) box.scrollTop += a.bottom + gap - bottom; else if (a.top - gap < b.top) box.scrollTop -= b.top - a.top + gap;
}
