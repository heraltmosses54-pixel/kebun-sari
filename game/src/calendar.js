// Calendar: day 1 is 1 Januari, day 365 is 31 Desember. Real month lengths,
// six two-month seasons, market days on the 12th-15th of every month.
import { MONTHS, SEASONS, MARKET_DAYS, GUIDEPOSTS } from './config.js';

/** { monthIndex, monthDay, monthName } for an absolute day 1..365. */
export function dateOf(day) {
  let rest = day;
  for (let i = 0; i < MONTHS.length; i += 1) {
    if (rest <= MONTHS[i].days) return { monthIndex: i, monthDay: rest, monthName: MONTHS[i].name };
    rest -= MONTHS[i].days;
  }
  return { monthIndex: 11, monthDay: 31, monthName: 'Desember' };
}

export function seasonOf(day) {
  for (const s of SEASONS) if (day >= s.from && day <= s.to) return s;
  return SEASONS[SEASONS.length - 1];
}

export function isMarketDay(day) {
  return MARKET_DAYS.includes(dateOf(day).monthDay);
}

export function guidepostFor(day) {
  return GUIDEPOSTS[dateOf(day).monthIndex];
}

/** Short date label, e.g. "14 Jan". */
export function shortDate(day) {
  const d = dateOf(day);
  return `${d.monthDay} ${d.monthName.slice(0, 3)}`;
}

/** Full date label, e.g. "Hari 14 · 14 Januari". */
export function longDate(day) {
  const d = dateOf(day);
  return `Hari ${day} · ${d.monthDay} ${d.monthName}`;
}

/** All day numbers of the current month, for the calendar grid. */
export function monthDays(day) {
  const d = dateOf(day);
  let first = 1;
  for (let i = 0; i < d.monthIndex; i += 1) first += MONTHS[i].days;
  const out = [];
  for (let n = 0; n < MONTHS[d.monthIndex].days; n += 1) out.push(first + n);
  return out;
}
