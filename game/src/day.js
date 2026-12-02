// The day: everything that happens when the sun sets. Growth, drying, pests,
// unlocks, new prices and new weather — then the warning popup (if anything
// went wrong) and the day summary. Returns { alerts, summary }.
import { TOTAL_DAYS, DRY_PER_NIGHT, DRY_PER_NIGHT_KEMARAU, CROPS, CROP_ORDER } from './config.js';
import { dateOf, seasonOf, guidepostFor } from './calendar.js';
import { rollWeather, WEATHER_LABEL } from './weather.js';
import { rollPrices } from './market.js';
import { spawnUlat, resolvePests } from './pests.js';
import { stageOf, STAGE_LABEL } from './crops.js';

/** Advance one day. Alerts are returned for the warning popup. */
export function endDay(state, rng) {
  const alerts = [];
  const lines = [];
  const season = seasonOf(state.day);
  const dry = season.id === 'kemarau' ? DRY_PER_NIGHT_KEMARAU : DRY_PER_NIGHT;

  // Growth + drying, bed by bed.
  state.beds.forEach((bed, i) => {
    if (!bed.crop) return;
    if (bed.withered) return;
    if (state.weather === 'hujan') bed.moisture = Math.min(100, bed.moisture + 40);
    else bed.moisture = Math.max(0, bed.moisture - dry);
    if (bed.sick > 0) return; // sick plants stop growing
    if (bed.moisture <= 0) {
      bed.withered = true;
      alerts.push(`🥀 ${bed.crop} di Bedeng ${i + 1} LAYU — tanah kering! Bersihkan untuk +1 Kompos.`);
      return;
    }
    const before = stageOf(bed);
    bed.growth += bed.boosted ? 1.2 : 1;
    const after = stageOf(bed);
    if (after === 3 && before !== 3) lines.push(`🌱 ${bed.crop} di Bedeng ${i + 1} sudah MATANG — panen dengan Celurit.`);
  });

  // Pests resolve at day's end: ulat eats, weed infects.
  alerts.push(...resolvePests(state));

  // New ulat may crawl in overnight.
  const ulatBed = spawnUlat(state, rng);
  if (ulatBed !== null) {
    lines.push(`🐛 ULAT muncul di Bedeng ${ulatBed + 1}! Usir dengan Tangan (U) sebelum hari berakhir.`);
  }

  // Unlocks: a crop opens the day coins first reach its gate, and stays open.
  for (const id of CROP_ORDER) {
    if (!state.unlocked[id] && state.coins >= CROPS[id].unlock) {
      state.unlocked[id] = true;
      lines.push(`🔓 Tanaman baru terbuka: ${CROPS[id].name.toUpperCase()}! Benih ${CROPS[id].seed} koin.`);
    }
  }

  // Tomorrow: new weather, new prices, new day.
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    state.over = true;
    state.won = state.coins >= 10000;
    return { alerts, summary: null, ended: true };
  }
  state.weather = rollWeather(rng, seasonOf(state.day).id, state.weather);
  rollPrices(state, rng);

  const d = dateOf(state.day);
  const summary = {
    day: state.day,
    weather: WEATHER_LABEL[state.weather],
    date: `${d.monthDay} ${d.monthName}`,
    season: seasonOf(state.day).name,
    market: '',
    lines,
    guidepost: guidepostFor(state.day),
  };
  if (lines.length === 0) summary.lines = ['Hari yang tenang — tanaman tumbuh dengan baik.'];
  state.log.push(summary);
  return { alerts, summary, ended: false };
}
