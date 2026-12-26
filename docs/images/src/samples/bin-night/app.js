import { binsTonight, nextPickups } from './schedule.js';

const schedule = await (await fetch('schedule.json')).json();
const today = new URLSearchParams(location.search).get('date') || new Date().toLocaleDateString('sv');
const $ = (id) => document.getElementById(id);
const say = (iso, opts) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', opts);
const list = (names) => names.length < 2 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names.at(-1).toLowerCase();

const bin = (color) => `<svg viewBox="0 0 120 150" aria-hidden="true">
  <path class="shade" d="M20 138h84"/>
  <circle class="wheel" cx="92" cy="132" r="12"/>
  <path fill="${color}" d="M16 40h88l-9 90a9 9 0 0 1-9 8H34a9 9 0 0 1-9-8z"/>
  <path class="side" d="M76 40h28l-9 90a9 9 0 0 1-9 8H72z"/>
  <path fill="${color}" d="M10 27a8 8 0 0 1 8-8h84a8 8 0 0 1 8 8v13H10z"/>
  <path class="lid" d="M10 34h100v6H10z"/>
  <path fill="${color}" d="M44 19v-4a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v4h-7v-3H51v3z"/>
</svg>`;

const tonight = binsTonight(schedule, today);
$('where').textContent = `${schedule.street}, ${say(today, { weekday: 'long', day: 'numeric', month: 'long' })}`;
$('title').textContent = tonight.length ? `${list(tonight.map((b) => schedule.bins[b].name))} out tonight` : 'Nothing out tonight';
$('by').textContent = tonight.length ? `At the kerb by ${schedule.outBy}` : 'Next pickup is on the right';
$('bins').innerHTML = tonight.map((b) => {
  const { name, color, holds } = schedule.bins[b];
  return `<li>${bin(color)}<div><b>${name}</b><span>${holds}</span></div></li>`;
}).join('');
$('next').innerHTML = nextPickups(schedule, today).map(({ date, bins }) => `<li>
  <time datetime="${date}"><b>${say(date, { day: 'numeric' })}</b>${say(date, { month: 'short' })}</time>
  <div><strong>${say(date, { weekday: 'long' })}</strong><span>${list(bins.map((b) => schedule.bins[b].name))}</span></div>
  <i>${bins.map((b) => `<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6" fill="${schedule.bins[b].color}"/></svg>`).join('')}</i></li>`).join('');
