/* Ten looks for one tab bar. The bar itself, tabLook, tabNews and tabCreate come from examples/web/tab-bar-looks.html.
   Here are only the page around it, the words and "Show me". */
const LOOKS = [
  { slug: 'floating-pill', name: 'Floating pill', use: 'Apps with a strong colour and pages that scroll under the bar.', watch: 'It covers content. The last row has to scroll clear of it.' },
  { slug: 'sliding-dot', name: 'Sliding dot', use: 'The quiet one. It fits nearly every app that draws its own bar.', watch: 'The dot is small, so the filled icon and the colour carry the state too.' },
  { slug: 'glass', name: 'Glass', use: 'Photos, maps and other full pictures that go on behind the bar.', watch: 'Test the words over your lightest and darkest picture. Pointless over a plain page.' },
  { slug: 'center-action', name: 'Center action', use: 'Only when making something is the main thing people come for.', watch: 'A bar normally holds places only. The button is no tab, so it opens, closes and says so by itself.' },
  { slug: 'label-reveal', name: 'Label reveal', use: 'A few icons that everybody knows, in an app people open every day.', watch: 'It hides the other words, which makes it the hardest to learn. The targets move. Visible labels stay the better default.' },
  { slug: 'curved-notch', name: 'Curved notch', use: 'A playful brand with three or four places of equal weight.', watch: 'The most work to keep right. The end places need room for the dip.' },
  { slug: 'glow', name: 'Glow', use: 'Music, games, night use. Apps that are dark all the time.', watch: 'One colour per place has to mean the same on the pages. It looks foreign in a light, calm app.' },
  { slug: 'bounce', name: 'Bounce', use: 'Apps for children, hobbies and habits, with pictures of their own.', watch: 'Jolly at first and tiring all day. Not for work, money or health.' },
  { slug: 'badge', name: 'Badge', use: 'When news matters more than style: messages, orders, jobs.', watch: 'Count only what the person can act on, and clear it when they open it. The dot pulses three times and rests.' },
  { slug: 'morph', name: 'Morph', use: 'A soft, friendly brand that wants one lively detail.', watch: 'The stretch is quick on purpose. Slower, it gets in the way.' },
];
const lookTabs = () => [['beds', 'plot', t('Beds', 'ערוגות')], ['jobs', 'tasks', t('Jobs', 'משימות')], ['sky', 'cloud', t('Sky', 'שמיים')], ['harvest', 'basket', t('Harvest', 'יבול')]];
const newJobs = n => (rtl() ? (n === 1 ? 'משימה חדשה אחת' : `${n} משימות חדשות`) : `${n} new`);

function setupLook(ph, d) {
  const pages = { ...gardenPages() }; pages.sky = pages.weather; pages.harvest = pages.log;
  const making = d.slug === 'center-action', news = d.slug === 'badge', list = lookTabs(), st = { tab: 'beds', n: 0, y: {} };
  ph.view.classList.add('has-tabs');
  ph.view.innerHTML = `<section class="stage-s"></section><div class="tb" data-look="${d.slug}">${making ? '<span class="veil"></span>' : ''}<nav aria-label="${t('Sections', 'אזורים')}, ${d.name}">${list.map(([id, ic, label], i) => `<button class="tab" data-place="${id}" ${i ? '' : 'aria-current="page"'}><span class="ic">${icon(ic)}</span><span class="lb">${label}</span></button>`).join('')}</nav>${making ? `<button class="plus" aria-expanded="false" aria-controls="fan"><span class="ic">${icon('plus')}</span><span class="lb">${t('New', 'חדש')}</span></button><div class="fan" id="fan" role="group" aria-label="${t('New', 'חדש')}">${[['photo', 'camera', t('Photo', 'צילום')], ['note', 'edit', t('Note', 'פתק')], ['voice', 'mic', t('Voice', 'הקלטה')]].map(([id, ic, label]) => `<button data-make="${id}"><span class="ic">${icon(ic)}</span><span class="lb">${label}</span></button>`).join('')}</div>` : ''}</div>`;
  const box = ph.$('.stage-s'), bar = ph.$('.tb'), tab = id => $(`[data-place=${id}]`, bar);
  const paint = () => {
    const photos = d.slug === 'glass' ? [0, 1, 2].map(i => `<div class="shot">${PHOTOS[(i + list.findIndex(l => l[0] === st.tab)) % 3]}</div>`).join('') : '';
    box.innerHTML = nav({ title: list.find(l => l[0] === st.tab)[2], tools: news ? `<button class="btn btn-soft" data-do="job"><span>${t('Add a job', 'עוד משימה')}</span></button>` : '' }) + `<div class="body" tabindex="0" role="region" aria-label="${list.find(l => l[0] === st.tab)[2]}, ${d.name}">${photos ? `<div class="shots">${photos}</div>` : `<ul class="list">${pages[st.tab]()}</ul>`}</div>`;
    const b = $('.body', box); b.scrollTop = st.y[st.tab] || 0; b.addEventListener('scroll', () => { st.y[st.tab] = b.scrollTop; }, { passive: true });
  };
  paint();
  const look = tabLook(bar); ph.replace = () => look.move(true);
  $('nav', bar).addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (!b) return;
    if (b.hasAttribute('aria-current')) return $('.body', box).scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    $$('nav .tab', bar).forEach(o => o.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); st.tab = b.dataset.place; look.move();
    if (news) { tabNews(b, 0); if (st.tab === 'jobs') st.n = 0; }
    paint(); enter($('.body', box), [{ opacity: 0 }, { opacity: 1 }], 150); say($('.nav-t', box).textContent);
  });
  if (making) $('.plus', bar).addEventListener('click', () => { if (ph.toast) ph.toast.shut(true); });
  if (making) tabCreate(bar, kind => toast(ph, { text: { photo: t('Photo added', 'הצילום נוסף'), note: t('Note added', 'הפתק נוסף'), voice: t('Recording added', 'ההקלטה נוספה') }[kind], label: t('Undo', 'ביטול'), fn: () => say(t('Taken back', 'בוטל')) }));
  if (news) {
    const add = n => { st.n += n; tabNews(tab('jobs'), st.n, newJobs(st.n)); };
    tabNews(tab('sky'), 'dot', t('frost on Thursday', 'קרה ביום חמישי')); add(2);
    act(box, { job: () => { if (st.tab === 'jobs') return say(t('Added', 'נוסף')); add(1); say(newJobs(st.n)); } });
  }
}
async function showLook(f, d) {
  const go = id => f.tap(`.tab[data-place=${id}]`);
  if (d.slug === 'center-action') { await go('jobs'); await f.rest(500); await f.tap('.plus'); await f.rest(1100); await f.tap('[data-make=note]'); return; }
  if (d.slug === 'badge') { await f.tap('[data-do=job]'); await f.rest(450); await f.tap('[data-do=job]'); await f.rest(700); await go('jobs'); await f.rest(700); await go('sky'); await f.rest(600); await go('beds'); return; }
  for (const id of ['jobs', 'sky', 'harvest', 'beds']) { await go(id); await f.rest(480); }
}
function lookCard(d) {
  const c = make(`<article class="card look" id="look-${d.slug}" aria-labelledby="t-look-${d.slug}"><header class="card-h"><h3 id="t-look-${d.slug}">${d.name}</h3><p class="hint">${d.use}</p></header><div class="slot"></div>
    <div class="card-b"><button class="pmain" data-play aria-label="Show me: ${d.name}">Show me</button><button class="pquiet" data-reset aria-label="Reset: ${d.name}">Reset</button></div>
    <dl class="notes"><div><dt>Watch for</dt><dd>${d.watch}</dd></div><div><dt>Name in the code</dt><dd><code>${d.slug}</code></dd></div></dl></article>`);
  $('#g-looks').append(c);
  const ph = new Phone($('.slot', c), { slug: `look-${d.slug}`, setup: p => setupLook(p, d) });
  playButton(c, ph, f => showLook(f, d));
}
