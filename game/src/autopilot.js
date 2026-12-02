// Autopilot: plays the real rules forward, deterministically, so a screenshot
// is what a short real game looks like. Strategy: plant the season-bonus crop
// when affordable, otherwise the cheapest unlocked; water every day; harvest
// at maturity; sell on market days or when the bag fills; cut weeds, chase
// ulat, cure sick plants with kompos.
import { CROP_ORDER, CROPS, BAG_MAX } from './config.js';
import { seasonOf, isMarketDay } from './calendar.js';
import { buySeed, sellBag } from './market.js';
import { plantSeed, waterBed, harvestBed, cutWeed, removeUlat, applyCompost, clearWithered, buyCompost } from './beds.js';
import { endDay } from './day.js';
import { isMature } from './crops.js';

function bestCropToPlant(state) {
  const season = seasonOf(state.day);
  const bonusIds = Object.keys(season.bonus);
  const affordable = CROP_ORDER.filter((id) => state.unlocked[id] && state.coins >= CROPS[id].seed);
  if (affordable.length === 0) return null;
  const bonusPick = bonusIds.find((id) => affordable.includes(id));
  if (bonusPick) return bonusPick;
  return affordable[affordable.length - 1]; // most expensive affordable = best return
}

function playDay(state, rng) {
  // Clear withered beds, chase ulat, cut weeds, cure sick.
  state.beds.forEach((bed, i) => {
    if (bed.withered) clearWithered(state, i);
    if (bed.ulat) removeUlat(state, i);
    if (bed.weed) cutWeed(state, i);
    if (bed.sick > 0 && state.compost > 0) applyCompost(state, i);
  });
  // Harvest what's mature.
  let harvested = false;
  state.beds.forEach((bed, i) => {
    if (isMature(bed)) {
      const res = harvestBed(state, i);
      if (res) harvested = true;
    }
  });
  // Sell on market days, when the bag fills, or whenever the purse is too
  // light to buy the next seed — an unsold bag stalls the whole year.
  const bagTotal = CROP_ORDER.reduce((s, id) => s + (state.bag[id] || 0), 0);
  if (bagTotal > 0 && (isMarketDay(state.day) || state.coins < 10 || bagTotal >= 6)) sellBag(state);
  // Buy + plant into empty beds — at most two new beds a day, so the beds
  // stay staggered at different ages instead of one synchronized wave.
  let plantedToday = 0;
  state.beds.forEach((bed, i) => {
    if (bed.crop || plantedToday >= 2) return;
    const pick = bestCropToPlant(state);
    if (!pick) return;
    buySeed(state, pick);
    plantSeed(state, rng, i, pick);
    plantedToday += 1;
  });
  // A weed sprouts the moment a seed is planted — cut it the same day, or
  // the plant is sick by nightfall. Same for any ulat that crawled in.
  state.beds.forEach((bed, i) => {
    if (bed.ulat) removeUlat(state, i);
    if (bed.weed) cutWeed(state, i);
  });
  // A sick plant needs kompos now, not tomorrow.
  if (state.beds.some((b) => b.sick > 0) && state.compost === 0 && state.coins >= 15) {
    buyCompost(state);
    state.beds.forEach((bed, i) => {
      if (bed.sick > 0 && state.compost > 0) applyCompost(state, i);
    });
  }
  // Water everything planted.
  state.beds.forEach((bed, i) => {
    if (bed.crop) waterBed(state, i);
  });
}

/** Play `days` days from the current state. Returns the last endDay result. */
export function playDays(state, rng, days) {
  let result = null;
  for (let n = 0; n < days; n += 1) {
    if (state.over) break;
    playDay(state, rng);
    result = endDay(state, rng);
    if (result.ended) break;
  }
  return result;
}
