// Bed actions: plant, water, harvest, clear a withered plant, apply compost.
// Every action answers at once and says what happened; a blocked action says
// exactly why it is blocked (the tool split is the rule: CELURIT harvests
// only, SABIT cuts weeds only, TANGAN removes ulat only).
import { BAG_MAX, COMPOST_PRICE, COMPOST_USES, WEED_CHANCE, WEED_CHANCE_PANEN } from './config.js';
import { seasonOf } from './calendar.js';
import { seasonBonus, isMature } from './crops.js';

/** Plant the seed in hand on an empty bed. Returns a message or null. */
export function plantSeed(state, rng, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (bed.crop) return 'Bedeng sudah ada tanaman.';
  if (bed.ulat) return 'Ada ULAT! Pakai Tangan (U) dulu.';
  if ((state.seeds[cropId] || 0) <= 0) return 'Tidak ada benih itu di tas.';
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.bonus = seasonBonus(state.day, cropId);
  bed.boosted = false;
  bed.sick = 0;
  bed.withered = false;
  bed.moisture = Math.max(bed.moisture, 40);
  const weedChance = seasonOf(state.day).id === 'panen' ? WEED_CHANCE_PANEN : WEED_CHANCE;
  bed.weed = rng() < weedChance;
  state.stats.planted += 1;
  return bed.weed ? `Tanam ${cropId} — awas, ada GULMA! Potong dengan Sabit (S).` : null;
}

/** Water a bed: moisture back to 100. */
export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.ulat) return 'Ada ULAT! Pakai Tangan (U) dulu.';
  if (!bed.crop) return 'Tidak ada tanaman — siram bedeng kosong tidak berguna.';
  bed.moisture = 100;
  return null;
}

/** Harvest a mature plant into the bag (max 10 per crop). */
export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.ulat) return 'Ada ULAT! Pakai Tangan (U) dulu.';
  if (!bed.crop) return 'Tidak ada tanaman di sini.';
  if (!isMature(bed)) return 'Belum matang — tunggu sampai berbunga penuh.';
  if ((state.bag[bed.crop] || 0) >= BAG_MAX) return `Tas penuh untuk ${bed.crop} (10)! Jual dulu.`;
  const crop = bed.crop;
  const bonus = bed.bonus;
  state.bag[crop] += 1;
  state.bagBonus[crop] = Math.max(state.bagBonus[crop] || 1, bonus);
  state.stats.harvested += 1;
  bed.crop = null;
  bed.growth = 0;
  bed.boosted = false;
  bed.sick = 0;
  return { crop, bonus };
}

/** Cut the weed on a bed. Sabit only — Panen never does this. */
export function cutWeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.ulat) return 'Ada ULAT! Pakai Tangan (U) dulu.';
  if (!bed.weed) return 'Tidak ada gulma di bedeng ini.';
  bed.weed = false;
  return null;
}

/** Remove the ulat. Tangan only — every other tool is blocked on this bed. */
export function removeUlat(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.ulat) return 'Tidak ada ulat di bedeng ini.';
  bed.ulat = false;
  return null;
}

/** Clear a withered plant: the bed is freed and earns +1 kompos use. */
export function clearWithered(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.withered) return 'Tanaman ini belum layu.';
  bed.crop = null;
  bed.growth = 0;
  bed.withered = false;
  bed.sick = 0;
  bed.weed = false;
  state.compost += 1;
  return 'Tanaman layu dibersihkan — dapat +1 Kompos.';
}

/** Buy kompos: 15 koin = 3 uses. */
export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) return 'Koin tidak cukup untuk Kompos (15).';
  state.coins -= COMPOST_PRICE;
  state.compost += COMPOST_USES;
  return null;
}

/** Apply kompos to a bed: +30 moisture, +20% growth until harvest, cures sick. */
export function applyCompost(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.ulat) return 'Ada ULAT! Pakai Tangan (U) dulu.';
  if (state.compost <= 0) return 'Tidak ada Kompos — beli dulu (+ Kompos ×3, 15 koin).';
  if (!bed.crop) return 'Tidak ada tanaman untuk diberi kompos.';
  state.compost -= 1;
  bed.moisture = Math.min(100, bed.moisture + 30);
  bed.boosted = true;
  if (bed.sick > 0) {
    bed.sick = 0;
    return 'Kompos diberikan — tanaman SAKIT sembuh!';
  }
  return null;
}
