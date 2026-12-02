// Screenshot scenes behind ?shot=cover|start|play|end. Each one plays the real
// rules forward from a fresh world with a fixed seed, so the frame is what a
// real game looks like and the same seed always gives the same frame.
import { TOTAL_DAYS } from './config.js';
import { playDays } from './autopilot.js';
import { buySeed, sellBag } from './market.js';
import { harvestBed } from './beds.js';
import { isMature } from './crops.js';

const COVER_DAYS = 14;

/** Harvest every mature bed (no selling — the bag must show the harvest). */
function harvestAll(state) {
  let n = 0;
  state.beds.forEach((bed, i) => {
    if (isMature(bed)) {
      const res = harvestBed(state, i);
      if (res) n += 1;
    }
  });
  return n;
}

/** Stage the named scene on `game` (which holds { state, rng }). */
export function stageShot(name, game) {
  const { state, rng } = game;
  if (name === 'cover') {
    playDays(state, rng, COVER_DAYS);
    // Show the inventory working: harvest what's ripe, keep two seeds in hand.
    harvestAll(state);
    buySeed(state, 'kangkung');
    buySeed(state, 'bayam');
    state.tool = 'siram';
    state.screen = 'play';
    game.cursor = { x: 430, y: 388 };
    state.banner = { text: 'Tomat +30% di Musim Hujan — bonus musim ini!', kind: 'info' };
    return { screen: 'play', best: 0 };
  }
  if (name === 'play') {
    // Play until a real harvest happens, then sell it — the banner quotes
    // the exact coins, so this is a genuine harvest moment.
    playDays(state, rng, 9);
    let harvested = harvestAll(state);
    let guard = 0;
    while (harvested === 0 && guard < 25 && !state.over) {
      playDays(state, rng, 1);
      harvested = harvestAll(state);
      guard += 1;
    }
    const sold = sellBag(state);
    // Replant so the garden still looks alive right after the harvest.
    playDays(state, rng, 1);
    state.tool = 'panen';
    state.screen = 'play';
    game.cursor = { x: 560, y: 330 };
    state.banner = sold.count > 0
      ? { text: `PANEN! Jual ${sold.count} hasil — +${sold.total} koin`, kind: 'good' }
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
