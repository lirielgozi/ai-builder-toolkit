/* The page around the phones: menu, settings, cards. */
const playButton = (c, ph, show) => {
  $('[data-play]', c).onclick = async e => { const b = e.currentTarget; ph.render(); b.classList.add('is-on'); await face(ph); try { await ph.finger.play(show); } finally { b.classList.remove('is-on'); } };
  $('[data-reset]', c).onclick = () => { ph.render(); ph.finger.stop(); };
};
const byGroup = g => DEFS.filter(d => d.group === g);
/* Bring the phone into view before it starts to move */
async function face(ph) { const r = ph.el.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 68); if (seen > r.height * .8) return; ph.el.scrollIntoView({ block: r.height > innerHeight - 80 ? 'end' : 'center', behavior: calm() ? 'auto' : 'smooth' }); await wait(calm() ? 60 : 650); }
const hintOf = d => d.hint[S.os];
function card(d) {
  const c = make(`<article class="card" id="${d.slug}" aria-labelledby="t-${d.slug}"><header class="card-h"><h3 id="t-${d.slug}">${d.name}</h3><p class="hint"></p></header><div class="slot"></div>
    <div class="card-b"><button class="pmain" data-play aria-label="Show me: ${d.name}">Show me</button><button class="pquiet" data-reset aria-label="Reset: ${d.name}">Reset</button></div>
    <dl class="notes"><div class="n-os n-ios"><dt>iPhone</dt><dd>${d.ios}</dd></div><div class="n-os n-android"><dt>Android</dt><dd>${d.android}</dd></div><div><dt>Use it for</dt><dd>${d.use}</dd></div><div><dt>Not for</dt><dd>${d.avoid}</dd></div>${d.note ? `<div class="n-note"><dt>Honest limit</dt><dd>${d.note}</dd></div>` : ''}</dl></article>`);
  $(`#g-${d.group}`).append(c); $('.hint', c).textContent = hintOf(d);
  const ph = new Phone($('.slot', c), d);
  playButton(c, ph, f => d.show(f));
}
DEFS.forEach(card);
LOOKS.forEach(lookCard);

/* Large phone and its list of things to try */
const TRY = [['swipe', 'Swipe a plant to the side to delete it'], ['undo', 'Bring it back with Undo'], ['open', 'Open a plant'], ['back', 'Go back with the arrow, or drag from the edge'], ['add', 'Add a plant, then try to swipe the sheet away'], ['tab', 'Water something on the Today tab']];
$('#try').innerHTML = TRY.map(([k, l]) => `<li data-k="${k}"><i>${icon('check')}</i><span>${l}</span></li>`).join('');
$('.field-bg').innerHTML = plan();
const hero = new Phone($('#heroPhone'), garden);
hero.did = k => { const key = k === 'water' ? 'tab' : k === 'tab' ? '' : k, li = key && $(`#try [data-k=${key}]`); if (li && !li.classList.contains('is-in')) { li.classList.add('is-in'); li.append(make('<span class="sr">, done</span>')); } };
const heroReset = () => { hero.state = null; hero.render(); $$('#try li').forEach(l => { l.classList.remove('is-in'); const s = $('.sr', l); if (s) s.remove(); }); };
$('#heroReset').onclick = heroReset;
$('#heroPlay').onclick = async () => {
  heroReset(); const s = side(); await face(hero);
  await hero.finger.play(async f => {
    if (ios()) { await f.drag('.sw:nth-child(2) .row', -150 * s, 0, 620, { fx: .7 }); await f.rest(600); await f.tap('.sw:nth-child(2) .act-del'); } else await f.drag('.sw:nth-child(2) .row', -210 * s, 0, 520, { fx: .75 });
    await f.rest(1000); await f.tap('.toast button'); await f.rest(700); await f.tap('.sw:nth-child(3) .row'); await f.rest(1100);
    await f.drag('.edge-s', 250 * s, 0, 700, { keep: 60 }); await f.rest(600); await f.tap('[data-tab=today]'); await f.rest(400); await f.tap('[data-wet]'); await f.rest(500); await f.tap('[data-tab=plants]');
  });
};

/* Menu */
const menuEl = $('#menu'), menuBtn = $('#menuBtn'), setBtn = $('#setBtn'), setEl = $('#settings');
menuEl.innerHTML = `<div class="menu-g menu-0"><a class="menu-t" href="#garden">Garden app</a><a class="menu-t" href="#cleanup">Clean up a screen</a></div>` + [['feedback', 'Feedback'], ['core', 'Core']].map(([g, n]) => `<div class="menu-g"><a class="menu-t" href="#${g}">${n}</a><ul>${byGroup(g).map(d => `<li><a href="#${d.slug}">${d.name}</a></li>`).join('')}</ul></div>`).join('') + `<div class="menu-g menu-looks"><a class="menu-t" href="#looks">Tab bar looks</a><ul>${LOOKS.map(d => `<li><a href="#look-${d.slug}">${d.name}</a></li>`).join('')}</ul></div>`;
const flip = (btnEl, box, on) => { btnEl.setAttribute('aria-expanded', on); if (box === menuEl) box.hidden = !on; else box.classList.toggle('is-open', on); };
const shutAll = () => { flip(menuBtn, menuEl, false); flip(setBtn, setEl, false); };
menuBtn.onclick = () => { const on = menuEl.hidden; shutAll(); flip(menuBtn, menuEl, on); };
setBtn.onclick = () => { const on = !setEl.classList.contains('is-open'); shutAll(); flip(setBtn, setEl, on); };
menuEl.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; shutAll(); const n = $(a.getAttribute('href')); if (n) { n.tabIndex = -1; setTimeout(() => n.focus({ preventScroll: true }), 0); } });
addEventListener('pointerdown', e => { if (!e.target.closest('.top')) shutAll(); });
$('.top').addEventListener('keydown', e => { if (e.key !== 'Escape') return; const b = !menuEl.hidden ? menuBtn : setBtn; shutAll(); b.focus(); });

/* Settings. Only a change of system or language draws the phones again. */
const root = document.body;
function apply(redraw) {
  root.dataset.os = S.os; root.dataset.theme = S.theme; root.dataset.lang = S.lang; root.classList.toggle('is-areas', S.areas); root.classList.toggle('is-safe', S.safe); root.classList.toggle('is-big', big());
  root.style.setProperty('--ts', S.ts); $('#tsv').textContent = Math.round(S.ts * 100) + '%';
  $$('[data-set]').forEach(g => $$('button', g).forEach(b => { const on = S[g.dataset.set] === b.dataset.v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }));
  $$('[data-tog]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.tog])); $('[data-ts="-1"]').disabled = S.ts <= 1; $('[data-ts="1"]').disabled = S.ts >= 2;
  DEFS.forEach(d => { $(`#${d.slug} .hint`).textContent = hintOf(d); });
  if (redraw) phones.forEach(p => p.render());
}
function change(k, v) { if (S[k] === v) return; const was = big(); S[k] = v; apply(k === 'os' || k === 'lang' || was !== big()); if (k === 'ts' && was === big()) phones.forEach(p => p.replace && p.replace()); }
setEl.addEventListener('click', e => {
  const r = e.target.closest('[data-set] button'), z = e.target.closest('[data-ts]'), g = e.target.closest('[data-tog]');
  if (r) change(r.parentElement.dataset.set, r.dataset.v); if (z) { change('ts', clamp(+(S.ts + .25 * z.dataset.ts).toFixed(2), 1, 2)); } if (g) change(g.dataset.tog, !S[g.dataset.tog]);
});
setEl.addEventListener('keydown', e => { const g = e.target.closest('[data-set]'); if (!g || !/^Arrow/.test(e.key)) return; e.preventDefault(); const o = $$('button', g).find(b => b !== e.target); o.click(); o.focus(); });

/* What is off the screen rests */
const eyes = new IntersectionObserver(list => list.forEach(x => { const p = phones.find(q => q.el === x.target); if (!p) return; p.near = x.isIntersecting; p.el.classList.toggle('is-rest', !x.isIntersecting); if (!x.isIntersecting) { p.finger.stop(); if (p.away) p.away(); } }), { threshold: 0 });
phones.forEach(p => eyes.observe(p.el));
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; phones.forEach(p => (p.replace ? p.replace() : p.slug === 'jiggle-mode' && p.render())); });
$('#vib').textContent = 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches ? 'This browser can vibrate the phone, so you should feel the haptic demo.' : 'A website can vibrate most Android phones. It cannot vibrate most iPhones or a computer, so here you only see it.';
apply(false);
window.demo = { phones, DEFS, S, change };
