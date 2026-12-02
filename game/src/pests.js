// Pests: ulat (caterpillar) and gulma (parasite weed). Both are decided by the
// day, never by the frame, so a staged screenshot replays exactly.
import { ULAT_CHANCE } from './config.js';

/** One ulat spawn roll per day: 28% on a random planted bed. */
export function spawnUlat(state, rng) {
  const planted = state.beds.map((b, i) => (b.crop && !b.ulat ? i : -1)).filter((i) => i >= 0);
  if (planted.length === 0) return null;
  if (rng() >= ULAT_CHANCE) return null;
  const bedIndex = planted[Math.floor(rng() * planted.length)];
  state.beds[bedIndex].ulat = true;
  return bedIndex;
}

/**
 * End-of-day pest resolution. Returns alert strings (shown in the warning
 * popup first; the fast-forward stops the moment one appears).
 * - Ulat left on a bed eats the whole plant: bed empty, seed lost.
 * - Weed left on a bed infects the plant: SICK, stops growing; dies after 2 days.
 */
export function resolvePests(state) {
  const alerts = [];
  state.beds.forEach((bed, i) => {
    const label = `Bedeng ${i + 1}`;
    if (bed.ulat && bed.crop) {
      const crop = bed.crop;
      bed.crop = null;
      bed.growth = 0;
      bed.ulat = false;
      bed.boosted = false;
      state.stats.eaten += 1;
      alerts.push(`🐛 ULAT memakan ${crop} di ${label} sampai habis!`);
    } else if (bed.ulat) {
      bed.ulat = false;
    }
    if (bed.weed && bed.crop) {
      if (bed.sick > 0) {
        bed.sick += 1;
        if (bed.sick >= 3) {
          const crop = bed.crop;
          bed.crop = null;
          bed.growth = 0;
          bed.withered = true;
          bed.sick = 0;
          bed.weed = false;
          alerts.push(`🥀 ${crop} di ${label} MATI karena sakit terlalu lama.`);
        }
      } else {
        bed.sick = 1;
        state.stats.sick += 1;
        alerts.push(`🤒 ${bed.crop} di ${label} SAKIT karena gulma! Beri Kompos sebelum mati.`);
      }
    }
  });
  return alerts;
}
