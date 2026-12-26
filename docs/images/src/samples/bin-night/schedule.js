// Works out which bins are collected on a day. No clock in here: the caller passes the date.
const DAY = 86400000;
const toMs = (iso) => Date.parse(iso + 'T00:00:00Z');
export const addDays = (iso, n) => new Date(toMs(iso) + n * DAY).toISOString().slice(0, 10);

function regularBins(schedule, iso) {
  return schedule.pickups
    .filter((p) => toMs(iso) >= toMs(p.first) && ((toMs(iso) - toMs(p.first)) / DAY) % p.everyDays === 0)
    .map((p) => p.bin);
}

/** Bins collected on a date, after the holiday moves in schedule.json. */
export function binsOn(schedule, iso) {
  const own = schedule.moved[iso] ? [] : regularBins(schedule, iso);
  const movedHere = Object.keys(schedule.moved).filter((from) => schedule.moved[from] === iso);
  return [...new Set([...own, ...movedHere.flatMap((from) => regularBins(schedule, from))])];
}

/** Bins to put out this evening: the ones collected tomorrow. */
export const binsTonight = (schedule, today) => binsOn(schedule, addDays(today, 1));

/** The next collection days, starting tomorrow. */
export function nextPickups(schedule, today, count = 5) {
  const out = [];
  for (let i = 1; out.length < count && i < 120; i++) {
    const date = addDays(today, i);
    const bins = binsOn(schedule, date);
    if (bins.length) out.push({ date, bins });
  }
  return out;
}
