// Game state: one plain object, created fresh by newGame(). The RNG lives
// beside it (not inside) so the state stays plain data.
import { BED_COUNT, START_COINS, CROPS, CROP_ORDER } from './config.js';
import { createRandom } from './random.js';
import { firstWeather } from './weather.js';

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 60, weed: false, ulat: false, sick: 0, withered: false, bonus: 1, boosted: false };
}

export function newGame(seed) {
  const rng = createRandom(seed);
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: Object.fromEntries(CROP_ORDER.map((c) => [c, 0])),
    bag: Object.fromEntries(CROP_ORDER.map((c) => [c, 0])),
    // Best season bonus among the harvested items of each crop in the bag.
    bagBonus: Object.fromEntries(CROP_ORDER.map((c) => [c, 1])),
    compost: 0,
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    weather: firstWeather(),
    // Today's price wobble per crop, 0.8-1.3, re-rolled every morning.
    wobble: Object.fromEntries(CROP_ORDER.map((c) => [c, 1])),
    unlocked: Object.fromEntries(CROP_ORDER.map((c) => [c, CROPS[c].unlock === 0])),
    tool: 'siram',
    holding: null,
    screen: 'title',
    popup: null,
    seasonInfoOpen: false,
    ff: null,
    muted: false,
    banner: null,
    toast: null,
    warnQueue: [],
    pendingSummary: null,
    stats: { planted: 0, harvested: 0, sold: 0, earned: 0, eaten: 0, sick: 0 },
    log: [],
    over: false,
    won: false,
  };
  return { state, rng };
}
