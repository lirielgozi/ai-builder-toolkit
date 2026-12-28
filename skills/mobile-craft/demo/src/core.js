/* Settings, springs, drags and the finger that shows a gesture. */
const S = { os: 'ios', theme: 'light', ts: 1, lang: 'en', areas: false, safe: false };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const t = (en, he) => (S.lang === 'he' ? he : en);
const ios = () => S.os === 'ios';
const rtl = () => S.lang === 'he';
const side = () => (rtl() ? -1 : 1);          /* 1 when text starts on the left */
const big = () => S.ts >= 1.45;
const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmQuery.matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const make = html => { const d = document.createElement('template'); d.innerHTML = html.trim(); return d.content.firstElementChild; };
const rubber = (over, room = 120) => (over * room) / (Math.abs(over) + room * 1.8);   /* pulls less and less past the end */

function say(text) {
  const box = $('#say');
  box.lang = S.lang; box.textContent = '';
  setTimeout(() => { box.textContent = text; }, 40);
}

/* A value with weight. It can be caught, thrown and sent somewhere else at any moment. */
class Spring {
  constructor(x, draw, { k = 380, c = 34 } = {}) { this.x = x; this.goal = x; this.v = 0; this.draw = draw; this.k = k; this.c = c; this.id = 0; draw(x); }
  get moving() { return this.id !== 0; }
  stop() { cancelAnimationFrame(this.id); this.id = 0; }
  set(x) { this.stop(); this.x = this.goal = x; this.v = 0; this.draw(x); }
  to(goal, { v, k = this.k, c = this.c, done } = {}) {
    this.stop(); this.goal = goal;
    if (v !== undefined) this.v = v;
    if (calm()) { this.v = 0; this.x = goal; this.draw(goal); if (done) setTimeout(done, 130); return; }
    const size = Math.max(1, Math.abs(goal - this.x)), rest = size > 4 ? .3 : .002;
    let last = performance.now();
    const step = now => {
      let left = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
      while (left > 0) {
        const h = Math.min(left, .004); left -= h;
        this.v += (-k * (this.x - goal) - c * this.v) * h;
        this.x += this.v * h;
      }
      if (Math.abs(this.x - goal) < rest && Math.abs(this.v) < rest * 12) {
        this.x = goal; this.v = 0; this.id = 0; this.draw(goal); if (done) done(); return;
      }
      this.draw(this.x); this.id = requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  }
}

/* Follows one pointer along one axis. The other axis is left to the page, so scrolling still works.
   grab() may return true to catch something that is still moving. */
function drag(el, { axis = 'x', grab, begin, move, end, can, slop = 6 }) {
  let p = null;
  const at = e => (axis === 'x' ? e.clientX : e.clientY);
  const cross = e => (axis === 'x' ? e.clientY : e.clientX);
  const onMove = e => {
    if (!p || e.pointerId !== p.id) return;
    let d = at(e) - p.a;
    const o = cross(e) - p.b;
    if (!p.on) {
      if (Math.abs(o) > slop + 2 && Math.abs(o) > Math.abs(d)) return finish(e, true);
      if (Math.abs(d) < slop) return;
      if (can && !can(Math.sign(d), e)) return finish(e, true);
      p.on = true; p.a += Math.sign(d) * slop; d = at(e) - p.a;
      if (begin) begin(e);
    }
    p.trail.push([e.timeStamp, at(e)]);
    while (p.trail.length > 2 && e.timeStamp - p.trail[0][0] > 90) p.trail.shift();
    move(d, e);
  };
  const finish = (e, off) => {
    if (!p || (e.pointerId !== undefined && e.pointerId !== p.id)) return;
    const q = p; p = null;
    removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel);
    if (!q.on) { if (q.caught && end) end(0, 0, true); return; }
    const first = q.trail[0], last = q.trail[q.trail.length - 1];
    const dt = last && first ? last[0] - first[0] : 0;
    const v = dt > 8 && e.timeStamp - last[0] < 80 ? ((last[1] - first[1]) / dt) * 1000 : 0;
    if (!off || q.moved) {
      const stopClick = c => { c.stopPropagation(); c.preventDefault(); };
      el.addEventListener('click', stopClick, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', stopClick, true), 60);
    }
    end(at(e) - q.a, v, off);
  };
  const onUp = e => finish(e, false), onCancel = e => finish(e, true);
  el.addEventListener('pointerdown', e => {
    if (p || e.button > 0) return;
    const caught = grab ? grab(e) === true : false;
    p = { id: e.pointerId, a: at(e), b: cross(e), on: caught, caught, trail: [[e.timeStamp, at(e)]] };
    addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
  });
  /* Once a drag is ours, the browser must not make a scroll or a fling of it. A fling would swallow the next tap. */
  el.addEventListener('touchmove', e => { if (p && p.on && e.cancelable) e.preventDefault(); }, { passive: false });
  return { get active() { return !!(p && p.on); } };
}

/* A press that is held. Small movements are allowed, scrolling cancels it. */
function hold(el, pick, ms, done, during) {
  let timer = 0, x = 0, y = 0;
  const stop = () => { clearTimeout(timer); if (timer && during) during(null); timer = 0; };
  el.addEventListener('pointerdown', e => {
    const target = e.target.closest(pick);
    if (!target || e.button > 0) return;
    x = e.clientX; y = e.clientY; stop();
    if (during) during(target, e);
    timer = setTimeout(() => { timer = 0; if (during) during(null); done(target, e); }, ms);
  });
  el.addEventListener('pointermove', e => { if (timer && Math.hypot(e.clientX - x, e.clientY - y) > 9) stop(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, stop));
  el.addEventListener('contextmenu', e => { if (e.target.closest(pick)) e.preventDefault(); });
}

/* Vibration where the browser has it, and always a drawing of it at the edges of the phone. */
const BUZZ = { tick: 8, tap: 14, good: [12, 60, 24], warn: [30, 70, 30], bad: [24, 50, 24, 50, 40] };
function buzz(ph, kind = 'tap') {
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(BUZZ[kind]);
  if (!ph.showBuzz) return;
  ph.el.classList.remove('is-buzz'); void ph.el.offsetWidth;
  ph.el.dataset.buzz = kind; ph.el.classList.add('is-buzz');
  clearTimeout(ph.buzzOff); ph.buzzOff = setTimeout(() => ph.el.classList.remove('is-buzz'), 520);
}

/* The finger behind "Show me". It sends the same pointer events as a hand, so it runs the same code. */
class Finger {
  constructor(ph) { this.ph = ph; this.dot = ph.$('.finger'); this.run = 0; this.pid = 900; }
  stop() { this.run++; this.dot.classList.remove('is-on', 'is-down'); if (this.last) { this.fire('pointercancel', this.last); this.last = null; } }
  async play(script) {
    this.stop(); const run = this.run; this.pid++;
    this.check = () => { if (run !== this.run) throw new Error('stopped'); };
    try { await script(this); this.check(); this.dot.classList.remove('is-on', 'is-down'); }
    catch (e) { if (e.message !== 'stopped') throw e; }
  }
  async rest(ms) { await wait(ms); this.check(); }
  el(q) { const n = typeof q === 'string' ? this.ph.$(q) : q(); if (!n) throw new Error('stopped'); return n; }
  point(n, fx = .5, fy = .5) { const r = n.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy }; }
  place(p) { const r = this.ph.$('.screen').getBoundingClientRect(); this.dot.style.translate = `${p.x - r.left}px ${p.y - r.top}px`; }
  fire(type, p) {
    const target = type === 'pointerdown' ? (this.over = p.on) : this.over;
    if (target) target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: this.pid, pointerType: 'touch', isPrimary: true, button: 0, clientX: p.x, clientY: p.y }));
  }
  async down(q, fx, fy) {
    const n = this.el(q), p = { ...this.point(n, fx, fy), on: n };
    this.place(p); this.dot.classList.add('is-on'); await this.rest(260);
    Object.assign(p, this.point(n, fx, fy)); this.place(p);
    this.dot.classList.add('is-down'); this.last = p; this.fire('pointerdown', p); return p;
  }
  up() { const p = this.last; this.last = null; this.dot.classList.remove('is-down'); if (p) this.fire('pointerup', p); }
  async tap(q, fx, fy) {
    const p = await this.down(q, fx, fy); p.on.classList.add('is-press'); await this.rest(130);
    p.on.classList.remove('is-press'); this.up();
    const c = p.on.closest('button,a,input,textarea,[role=button]') || p.on;
    if (c.matches('input,textarea')) c.focus({ preventScroll: true }); else c.click();
    await this.rest(260); this.dot.classList.remove('is-on');
  }
  async hold(q, ms) { await this.down(q); await this.rest(ms); this.up(); await this.rest(200); this.dot.classList.remove('is-on'); }
  async drag(q, dx, dy, ms = 600, { fx, fy, keep = 0 } = {}) {
    const p = await this.down(q, fx, fy), x = p.x, y = p.y, t0 = performance.now();
    for (;;) {
      const u = Math.min(1, (performance.now() - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
      p.x = x + dx * e; p.y = y + dy * e; this.place(p); this.fire('pointermove', p);
      if (u === 1) break;
      await new Promise(r => requestAnimationFrame(r)); this.check();
    }
    await this.rest(keep || 90); this.up(); await this.rest(260); this.dot.classList.remove('is-on');
  }
}
