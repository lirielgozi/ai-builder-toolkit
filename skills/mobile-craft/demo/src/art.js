/* Every icon and picture here is drawn for this page. */
const IC = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  sprout: '<path d="M12 21v-9"/><path class="f" d="M12 13C12 8.5 9 6 4 6c0 4.6 2.8 7 8 7Z"/><path class="f" d="M12 11c0-4 2.5-6.5 8-7 0 4.5-2.6 7-8 7Z"/>',
  basket: '<path class="f" d="M4 10h16l-1.7 8.4a2 2 0 0 1-2 1.600H7.7a2 2 0 0 1-2-1.6Z"/><path d="m8 10 3-6M16 10l-3-6"/>',
  plot: '<rect class="f" x="4" y="4" width="7" height="16" rx="1.8"/><rect class="f" x="14" y="4" width="6" height="7" rx="1.8"/><rect class="f" x="14" y="14" width="6" height="6" rx="1.8"/>',
  tasks: '<path class="f" d="M6 5h12a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 6 5Z"/><path d="M9 3v4M15 3v4"/><path class="cut" d="m8.7 13.2 2.3 2.3 4.3-4.5"/>',
  people: '<circle class="f" cx="9" cy="8.5" r="3.5"/><path class="f" d="M2.5 19.5c0-4 2.8-5.5 6.5-5.5s6.5 1.500 6.5 5.5Z"/><path d="M15.5 5.200a3.5 3.5 0 0 1 0 6.600M18 14.500c2.300.7 3.500 2.300 3.5 5"/>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z"/><circle cx="12" cy="13" r="3.2"/>', mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M6 12h12"/>',
  back: '<path d="m14.5 5-7 7 7 7"/>', arrow: '<path d="M20 12H4.5M11 5l-7 7 7 7"/>', next: '<path d="m9.5 6 6 6-6 6"/>',
  more: '<circle class="s" cx="5.5" cy="12" r="1.5"/><circle class="s" cx="12" cy="12" r="1.5"/><circle class="s" cx="18.5" cy="12" r="1.5"/>',
  dots: '<circle class="s" cx="12" cy="5.5" r="1.6"/><circle class="s" cx="12" cy="12" r="1.6"/><circle class="s" cx="12" cy="18.5" r="1.6"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7"/><path class="f" d="m6.5 7 .8 11.200A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.800L17.5 7"/><path d="M10.3 11v5M13.7 11v5"/>',
  drop: '<path class="f" d="M12 3.5c3.5 4 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.5-6.2 6-10.2Z"/>',
  heart: '<path class="f" d="M12 20C6.5 16 3.5 12.8 3.5 9.200A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.500C20.5 12.8 17.5 16 12 20Z"/>',
  bell: '<path class="f" d="M6 16.500V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15Z"/><path d="M10 20.5c1.200.9 2.800.9 4 0"/>',
  belloff: '<path d="M8 6.600A6 6 0 0 1 18 11v4M6 11v5.500L4.5 18H17M10 20.5c1.200.9 2.800.9 4 0M4 4l16 16"/>',
  sound: '<path class="f" d="M4 9.5h3.500L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  check: '<path d="m5 12.5 4.7 4.700L19.5 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M9.5 3h5"/>',
  undo: '<path d="M8.5 5 4 9.5 8.5 14"/><path d="M4.5 9.500H14a5.5 5.5 0 0 1 0 11h-3"/>',
  refresh: '<path d="M19 8.500A8 8 0 1 0 20 13"/><path d="M19.5 4v5h-5"/>',
  truck: '<path class="f" d="M3 6.5h11v10H3Z"/><path class="f" d="M14 10h3.8l3.2 3.2v3.3h-7Z"/><circle class="o" cx="7.5" cy="17.5" r="2"/><circle class="o" cx="17" cy="17.5" r="2"/>',
  save: '<path d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', album: '<rect x="4" y="7" width="16" height="13" rx="2.5"/><path d="M7 4h10"/>',
  share: '<path d="M12 14.500V4M8 7.5 12 3.5l4 4M7 11H5.5v9h13v-9H17"/>', nodes: '<circle class="f" cx="6" cy="12" r="2.3"/><circle class="f" cx="17.5" cy="6" r="2.3"/><circle class="f" cx="17.5" cy="18" r="2.3"/><path d="m8 11 7.3-4M8 13l7.3 4"/>',
  edit: '<path class="f" d="m5 16-1 4 4-1L19 8l-3-3Z"/><path d="m13.5 7.5 3 3"/>',
  gear: '<path d="M4 8h9M18 8h2M4 16h3M12 16h8"/><circle class="f" cx="15.5" cy="8" r="2.5"/><circle class="f" cx="9.5" cy="16" r="2.5"/>',
  cloud: '<path class="f" d="M7.5 18.5a4.5 4.5 0 0 1-.5-9 5.5 5.5 0 0 1 10.5 1.2 4 4 0 0 1-.5 7.8Z"/>',
  cloudoff: '<path d="M9 7.3a5.5 5.5 0 0 1 8.5 3.4 4 4 0 0 1 2.2 6.3M15.5 18.5h-8a4.5 4.5 0 0 1-.5-9M4 4l16 16"/>',
  frost: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  waves: '<circle class="s w0" cx="12" cy="18" r="1.7"/><path class="w1" d="M8.5 14.5a5 5 0 0 1 7 0"/><path class="w2" d="M5.7 11.5a9 9 0 0 1 12.6 0"/><path class="w3" d="M3 8.5a13 13 0 0 1 18 0"/>',
  erase: '<path d="M9 5.5h10.5v13H9L3 12Z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/>', lock: '<rect class="f" x="5.5" y="11" width="13" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  chat: '<path class="f" d="M4 5.5h16v11h-9L7 20v-3.500H4Z"/>', alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>', out: '<path d="M10 5H5v14h5M10.5 12H20M16 8l4 4-4 4"/>',
};
const icon = (name, cls = '') => `<svg class="i i-${name} ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[name]}</svg>`;
/* Icons that point along the reading direction turn round in Hebrew. */
const turn = name => icon(name, 'i-turn');

const leaf = (x, y, r, s, c, v = '#ffffff55') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${c}" d="M0 0C-8-5-8.5-16 0-24 8.5-16 8-5 0 0Z"/><path fill="none" stroke="${v}" stroke-width="1.1" stroke-linecap="round" d="M0-2v-16"/></g>`;
const G = ['#12573a', '#1f7a4f', '#3d9b69', '#76bf95', '#b5dfc6', '#e2f2e8'];
const ruffle = (cx, cy, r, n, b, c, turnBy = 0) => { let d = ''; for (let i = 0; i < n; i++) { const a = ((i + turnBy) / n) * Math.PI * 2; d += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${b}" fill="${c}"/>`; } return d + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`; };
const PLANTS = {
  basil: `<path d="M24 44V22" stroke="${G[0]}" stroke-width="2" stroke-linecap="round"/>${leaf(24, 36, -72, .72, G[1])}${leaf(24, 36, 72, .72, G[1])}${leaf(24, 28, -46, .86, G[2])}${leaf(24, 28, 46, .86, G[2])}${leaf(24, 24, 0, .84, G[3])}`,
  peas: `<path fill="${G[1]}" d="M6 17c2 15 14 21 25 14 6-4 9-10 11-18-7 7-13 10-20 10-6 0-11-2-16-6Z"/><path fill="${G[4]}" d="M9.5 21c3 10 13 14 21 8.5 4-2.8 6.5-7 8.5-12-5 5-11 8-17 8-5 0-9-1.5-12.5-4.5Z"/>${[[15, 27.5, 3.200], [21, 30, 3.700], [27.5, 28.5, 3.500], [33, 24.5, 2.900]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${G[2]}"/><circle cx="${c[0] - 1}" cy="${c[1] - 1}" r="${c[2] * .3}" fill="#fff" opacity=".6"/>`).join('')}<path d="M42 13c1-3 0-5-2-6" fill="none" stroke="${G[1]}" stroke-width="2" stroke-linecap="round"/>`,
  kale: `<path d="M24 44V20" stroke="#a9c4cf" stroke-width="3" stroke-linecap="round"/>${[[15, 31, 6], [33, 31, 6], [13, 23, 6.500], [35, 23, 6.500], [16, 15, 6.500], [32, 15, 6.500], [24, 11, 7]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#3a6272"/>`).join('')}<ellipse cx="24" cy="22" rx="11" ry="13" fill="#4d7a8a"/><path d="M24 40V13M24 32l-8-5M24 32l8-5M24 24l-8-6M24 24l8-6" fill="none" stroke="#c6dbe3" stroke-width="1.7" stroke-linecap="round"/>`,
  courgette: `<g transform="rotate(42 24 24)"><rect x="17" y="8" width="14" height="33" rx="7" fill="${G[1]}"/><path d="M21 13v24M24.5 12v27M28 14v22" stroke="${G[3]}" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="6 3"/><path d="M20 9.5 21.5 4h5L28 9.5Z" fill="${G[3]}"/></g>`,
  lettuce: ruffle(24, 25, 13, 10, 5.5, G[2]) + ruffle(24, 25, 9, 9, 4.4, G[3], .5) + ruffle(24, 25, 5, 7, 3.2, G[4]) + `<circle cx="24" cy="25" r="3" fill="${G[5]}"/>`,
  leek: `<path d="M24 25C18 18 12 12 9 5c7 3 12 9 15 14M24 25c6-7 12-13 15-20-7 3-12 9-15 14" fill="${G[2]}"/><path d="M20.5 24C20 15 21 9 24 4c3 5 4 11 3.5 20Z" fill="${G[1]}"/><path d="M20 23h8l-.6 17a3.4 3.4 0 0 1-6.8 0Z" fill="#f3faf5" stroke="${G[4]}" stroke-width="1"/><path d="M22 43.5v2M24 44v2.5M26 43.5v2" stroke="${G[4]}" stroke-width="1" stroke-linecap="round"/>`,
  mint: `<path d="M24 45V10" stroke="${G[0]}" stroke-width="1.8" stroke-linecap="round"/>${[[38, .66], [29, .58], [20, .46]].map(([y, s], i) => leaf(24, y, -66, s, G[2 + (i > 1)]) + leaf(24, y, 66, s, G[1 + (i > 0)])).join('')}${leaf(24, 13, -14, .38, G[3])}${leaf(24, 13, 22, .36, G[4])}`,
  beans: `<path d="M11 8c-4 12-1 25 9 32 3-2 3-5 1-8-5-6-7-14-6-23Z" fill="${G[1]}"/><path d="M31 6c4 12 2 26-7 35-3-1-4-4-2-8 5-8 6-16 4-26Z" fill="${G[2]}"/><path d="M13 14c0 7 2 14 6 19M29.5 12c1 8-1 16-5 23" fill="none" stroke="${G[4]}" stroke-width="1.5" stroke-linecap="round"/>`,
};
const plant = (id, cls = '') => `<span class="pic ${cls}"><svg viewBox="0 0 48 48" aria-hidden="true">${PLANTS[id] || PLANTS.basil}</svg></span>`;

/* Three drawn "photos" of the garden */
const rows = (n, c1, c2) => Array.from({ length: n }, (_, i) => { const a = -1.5 + (3 / (n - 1)) * i, x = 160 + a * 34, X = 160 + a * 190; return `<path d="M${x} 196 L${X - 34} 420 L${X + 34} 420 Z" fill="${c1}"/>` + [0, 1, 2, 3, 4, 5].map(j => { const u = (j + .6) / 6, k = u * u; return `<g transform="translate(${x + (X - x) * k} ${198 + 222 * k}) scale(${.18 + k * 1.5})">${leaf(0, 6, -58, .9, c2[0])}${leaf(0, 6, 58, .9, c2[0])}${leaf(0, 4, -24, .9, c2[1])}${leaf(0, 4, 24, .9, c2[1])}</g>`; }).join(''); }).join('');
const scene = (n, sky, hill, hill2, soil, bed, lv, extra = '') => `<svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk${n}" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="320" height="420" fill="url(#sk${n})"/><path d="M0 150c40-30 80-34 124-12s90 6 122-18 54-18 74-8v110H0Z" fill="${hill}"/><path d="M0 182c60-26 104-16 158-6s104-10 162-14v60H0Z" fill="${hill2}"/>${extra}<path d="M0 196h320v224H0Z" fill="${soil}"/>${rows(5, bed, lv)}</svg>`;
const PHOTOS = [
  scene(1, ['#a9cfe0', '#e8f4f3'], '#8db4b5', '#5f9a7f', '#3f5a55', '#2c423f', [G[1], G[3]], '<g><rect x="222" y="138" width="58" height="60" fill="#e9f1f0"/><path d="M214 142 251 112l37 30Z" fill="#47606b"/><rect x="243" y="164" width="17" height="34" fill="#5b7a8c"/></g>'),
  scene(2, ['#7fa3b8', '#dbe9e6'], '#6b909c', '#3f7a63', '#33494a', '#243638', ['#3a6272', '#86adba'], '<circle cx="70" cy="70" r="24" fill="#f4faf8"/>'),
  scene(3, ['#cfe5ec', '#f6fbfa'], '#a9cbc4', '#76b092', '#56706a', '#3c544f', [G[2], G[4]], '<path d="M44 198V104" stroke="#47606b" stroke-width="6"/><circle cx="44" cy="96" r="34" fill="#3d9b69"/><circle cx="66" cy="112" r="20" fill="#5fb286"/>'),
];

/* The garden seen from above */
const BEDS = [[18, 22, 122, 88], [160, 22, 142, 88], [18, 130, 122, 150], [160, 130, 142, 66], [160, 214, 142, 66]];
const plan = (on = -1) => `<svg class="plan" viewBox="0 0 320 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="320" height="300" class="plan-g"/>${BEDS.map((b, i) => { let d = ''; const gx = 22, gy = 22; for (let y = b[1] + 16; y < b[1] + b[3] - 6; y += gy) for (let x = b[0] + 16; x < b[0] + b[2] - 6; x += gx) d += i % 3 === 1 ? `<path d="M${x - 5} ${y}h10M${x} ${y - 5}v10"/>` : i % 3 === 2 ? `<circle cx="${x}" cy="${y}" r="5"/>` : `<path d="M${x - 5} ${y + 3}q5-11 10 0"/>`; return `<g class="bed ${i === on ? 'is-on' : ''}"><rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="9"/>${d}</g>`; }).join('')}</svg>`;
