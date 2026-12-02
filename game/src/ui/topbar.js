// Topbar: coins, day, date, season pill (+ clickable info bar), weather,
// monthly guidepost. Updated on every refresh.
import { dateOf, seasonOf, guidepostFor } from '../calendar.js';
import { WEATHER_LABEL } from '../weather.js';

export function renderTopbar(game) {
  const { state } = game;
  const d = dateOf(state.day);
  const season = seasonOf(state.day);
  document.getElementById('coins').textContent = state.coins.toLocaleString('id-ID');
  document.getElementById('dayLabel').textContent = `Hari ${state.day}/365`;
  document.getElementById('dateLabel').textContent = `${d.monthDay} ${d.monthName}`;
  document.getElementById('seasonName').textContent = season.name;
  document.getElementById('weatherLabel').textContent = `Cuaca: ${WEATHER_LABEL[state.weather]}`;
  document.getElementById('guideLabel').textContent = `Target ${d.monthName}: ${guidepostFor(state.day).toLocaleString('id-ID')}`;
  document.getElementById('muteBtn').textContent = state.muted ? '🔇' : '🔊';
  document.getElementById('ffStop').classList.toggle('hidden', !state.ff);
  const info = document.getElementById('seasonInfo');
  if (state.seasonInfoOpen) {
    info.classList.remove('hidden');
    info.textContent = `${season.name} (${season.months}) — ${season.note} Setiap musim memberi bonus +30–40% untuk satu tanaman.`;
  } else {
    info.classList.add('hidden');
  }
}
