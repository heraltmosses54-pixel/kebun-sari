// Screenshot scenes behind ?shot=cover|start|play|end. Each one plays the real
// rules forward from a fresh world with a fixed seed, so the frame is what a
// real game looks like and the same seed always gives the same frame. The
// cover and harvest scenes search forward through real simulated days for
// the richest honest frame (full beds at several stages, full bag, market
// day, large purse) instead of staging the sparse first fortnight.
import { TOTAL_DAYS, CROP_ORDER } from './config.js';
import { playDays } from './autopilot.js';
import { buySeed, sellBag } from './market.js';
import { plantSeed, waterBed, harvestBed, cutWeed, removeUlat, applyCompost, clearWithered, buyCompost } from './beds.js';
import { endDay } from './day.js';
import { isMature, stageOf } from './crops.js';
import { isMarketDay, seasonOf } from './calendar.js';
import { CROPS } from './config.js';

/** One day of varied play: rotate all five crops through the beds (the
 * autopilot monocultures the season bonus), harvest into the bag but keep
 * two mature beds standing, sell only when the bag is nearly full. */
function varietyDay(state, rng, rot) {
  state.beds.forEach((bed, i) => {
    if (bed.withered) clearWithered(state, i);
    if (bed.ulat) removeUlat(state, i);
    if (bed.weed) cutWeed(state, i);
    if (bed.sick > 0 && state.compost > 0) applyCompost(state, i);
  });
  let mature = state.beds.filter((b) => isMature(b)).length;
  state.beds.forEach((bed, i) => {
    if (isMature(bed) && mature > 2 && typeof harvestBed(state, i) === 'object') mature -= 1;
  });
  const bagTotal = CROP_ORDER.reduce((s, id) => s + (state.bag[id] || 0), 0);
  if (bagTotal >= 20) sellBag(state);
  let plantedToday = 0;
  state.beds.forEach((bed, i) => {
    if (bed.crop || plantedToday >= 2) return;
    for (let k = 0; k < CROP_ORDER.length; k += 1) {
      const pick = CROP_ORDER[(rot.n + k) % CROP_ORDER.length];
      if (state.unlocked[pick] && buySeed(state, pick) === null) {
        plantSeed(state, rng, i, pick);
        rot.n += 1;
        plantedToday += 1;
        break;
      }
    }
  });
  state.beds.forEach((bed, i) => {
    if (bed.ulat) removeUlat(state, i);
    if (bed.weed) cutWeed(state, i);
    if (bed.crop) waterBed(state, i);
  });
  if (state.beds.some((b) => b.sick > 0) && state.compost === 0) buyCompost(state);
}

/** How rich the current frame reads: full beds, stage + crop variety,
 * mature beds standing, market day, purse, bag, clear weather. */
function frameScore(state) {
  const planted = state.beds.filter((b) => b.crop);
  const stages = new Set(planted.map((b) => stageOf(b)));
  const crops = new Set(planted.map((b) => b.crop)).size;
  const mature = planted.filter((b) => isMature(b)).length;
  const bagTotal = CROP_ORDER.reduce((s, id) => s + (state.bag[id] || 0), 0);
  const weatherBonus = { cerah: 8, hujan: 2, mendung: -4, kemarau: -2 }[state.weather] || 0;
  return planted.length * 10 + stages.size * 10 + crops * 6 + mature * 5
    + (isMarketDay(state.day) ? 20 : 0) + Math.min(state.coins / 1000, 15)
    + Math.min(bagTotal, 10) + weatherBonus;
}

/** Play to a rich mid/late-year state and restore the best real frame found.
 * Returns after restoring; the caller dresses the frame (tool, banner). */
function stageRichYear(state, rng) {
  playDays(state, rng, 70); // earn + unlock every crop first
  const rot = { n: 0 };
  let best = null;
  let bestScore = -Infinity;
  for (let d = 0; d < 240 && !state.over; d += 1) {
    varietyDay(state, rng, rot);
    if (state.day > 100) {
      const score = frameScore(state);
      if (score > bestScore) {
        bestScore = score;
        best = structuredClone(state);
      }
    }
    endDay(state, rng);
  }
  if (best) Object.assign(state, best);
  // Stock the bag's seed shelf + kompos with real purchases, so the
  // inventory panels read full. Coins are plentiful by now.
  for (const id of CROP_ORDER) {
    while ((state.seeds[id] || 0) < 3 && buySeed(state, id) === null) { /* buy */ }
  }
  while (state.compost < 6 && buyCompost(state) === null) { /* buy */ }
}

function seasonBanner(state) {
  const season = seasonOf(state.day);
  const bonusText = Object.entries(season.bonus)
    .map(([crop, mult]) => `${CROPS[crop].name} +${Math.round((mult - 1) * 100)}%`).join(' · ');
  return isMarketDay(state.day)
    ? { text: `🛒 Hari Pasar ×1,5 · ${bonusText} (${season.name})`, kind: 'good' }
    : { text: `${bonusText} di ${season.name} — bonus musim ini!`, kind: 'info' };
}

/** Stage the named scene on `game` (which holds { state, rng }). */
export function stageShot(name, game) {
  const { state, rng } = game;
  if (name === 'cover') {
    stageRichYear(state, rng);
    state.tool = 'siram'; // watering can in hand over a planted bed
    state.screen = 'play';
    game.cursor = { x: 460, y: 300 };
    state.banner = seasonBanner(state);
    return { screen: 'play', best: 0 };
  }
  if (name === 'play') {
    // Same rich year, then a genuine market-day harvest + sale: the banner
    // quotes the exact coins the sale paid.
    stageRichYear(state, rng);
    let harvested = 0;
    state.beds.forEach((bed, i) => {
      if (isMature(bed) && typeof harvestBed(state, i) === 'object') harvested += 1;
    });
    const sold = sellBag(state);
    state.tool = 'panen';
    state.screen = 'play';
    game.cursor = { x: 560, y: 330 };
    state.banner = sold.count > 0
      ? { text: `PANEN! Jual ${sold.count} hasil — +${sold.total.toLocaleString('id-ID')} koin`, kind: 'good' }
      : { text: 'PANEN! Tanaman matang — panen dengan Celurit', kind: 'good' };
    return { screen: 'play', best: 0 };
  }
  if (name === 'end') {
    playDays(state, rng, TOTAL_DAYS);
    state.screen = 'over';
    return { screen: 'over', best: state.coins };
  }
  // start (default): fresh day 1, title screen over the empty garden.
  state.screen = 'title';
  return { screen: 'title', best: 0 };
}
