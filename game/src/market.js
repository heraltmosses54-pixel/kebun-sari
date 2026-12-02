// Market: every morning each crop's price wobbles 0.8-1.3x. On market days
// (12th-15th of every month) everything pays 1.5x more. The season bonus a
// plant was planted with multiplies its own sell price.
import { CROPS, MARKET_MULT } from './config.js';
import { isMarketDay } from './calendar.js';

/** Roll today's wobble for every crop (seeded, so shots replay). */
export function rollPrices(state, rng) {
  for (const id of Object.keys(state.wobble)) {
    state.wobble[id] = 0.8 + rng() * 0.5;
  }
}

/** Today's sell price for one crop, with its planted bonus. */
export function sellPrice(state, cropId, bonus) {
  const base = CROPS[cropId].sell;
  const price = base * state.wobble[cropId] * (isMarketDay(state.day) ? MARKET_MULT : 1) * (bonus || 1);
  return Math.round(price);
}

/** Sell price without a planted bonus (the price list shows this). */
export function listPrice(state, cropId) {
  const base = CROPS[cropId].sell;
  return Math.round(base * state.wobble[cropId] * (isMarketDay(state.day) ? MARKET_MULT : 1));
}

/** Buy one seed: checks the coin gate, then the price. Returns an error or null. */
export function buySeed(state, cropId) {
  if (!state.unlocked[cropId]) return `${CROPS[cropId].name} belum terbuka (${CROPS[cropId].unlock} koin).`;
  if (state.coins < CROPS[cropId].seed) return 'Koin tidak cukup untuk benih itu.';
  state.coins -= CROPS[cropId].seed;
  state.seeds[cropId] += 1;
  return null;
}

/** Sell everything in the bag. Harvested items keep their planted bonus, so
 * the bag stores bonus per crop as the best bonus among its items. */
export function sellBag(state) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(state.bag)) {
    const n = state.bag[id];
    if (n <= 0) continue;
    const bonus = state.bagBonus?.[id] || 1;
    total += sellPrice(state, id, bonus) * n;
    count += n;
    state.bag[id] = 0;
    if (state.bagBonus) state.bagBonus[id] = 1;
  }
  state.coins += total;
  state.stats.sold += count;
  state.stats.earned += total;
  return { total, count };
}
