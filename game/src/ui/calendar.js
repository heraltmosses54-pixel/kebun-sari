// Kalender Musim: the current month as a grid, rendered into the calendar
// popup. Cells show ONLY the day number + the market-day mark (red
// underline on 12-15) — the season is already in the header topbar. The
// legend names the CURRENT season's bonus only, so the popup stays short
// and never overflows.
import { CROPS } from '../config.js';
import { monthDays, dateOf, seasonOf, isMarketDay } from '../calendar.js';

export function renderCalendar(game, calEl, legendEl) {
  const { state } = game;
  const d = dateOf(state.day);
  calEl.innerHTML = '';
  for (const day of monthDays(state.day)) {
    const cell = document.createElement('div');
    const dd = dateOf(day);
    cell.className = 'calcell'
      + (isMarketDay(day) ? ' market' : '')
      + (day === state.day ? ' today' : '')
      + (day < state.day ? ' past' : '');
    cell.textContent = dd.monthDay;
    cell.title = isMarketDay(day) ? 'Hari Pasar — harga ×1,5' : '';
    calEl.appendChild(cell);
  }
  const season = seasonOf(state.day);
  const bonusText = Object.entries(season.bonus)
    .map(([crop, mult]) => `${CROPS[crop].name} +${Math.round((mult - 1) * 100)}%`).join(' · ');
  legendEl.innerHTML = `<b>${d.monthName}</b> · ${season.name} — bonus: ${bonusText}<br>` +
    `🛒 Hari Pasar: tanggal 12–15 (harga ×1,5)`;
}

/** The season calendar as a one-line strip, always on screen above the
 * stage: month + season bonus, every day of the month, market days
 * underlined, today highlighted. Same data as the popup grid. */
export function renderCalStrip(game) {
  const el = document.getElementById('calStrip');
  if (!el) return;
  const { state } = game;
  const d = dateOf(state.day);
  const season = seasonOf(state.day);
  const bonusText = Object.entries(season.bonus)
    .map(([crop, mult]) => `${CROPS[crop].name} +${Math.round((mult - 1) * 100)}%`).join(' · ');
  let cells = '';
  for (const day of monthDays(state.day)) {
    const dd = dateOf(day);
    const cls = 'stripday'
      + (isMarketDay(day) ? ' market' : '')
      + (day === state.day ? ' today' : '')
      + (day < state.day ? ' past' : '');
    cells += `<span class="${cls}">${dd.monthDay}</span>`;
  }
  el.innerHTML =
    `<span class="striplabel">📅 <b>${d.monthName}</b> · ${season.name} — bonus ${bonusText}</span>` +
    `<span class="stripdays">${cells}</span>` +
    `<span class="striplegend">🛒 Hari Pasar 12–15 · harga ×1,5</span>`;
}
