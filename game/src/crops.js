// Crops: growth stages, season bonus locked at planting, and the stage a
// plant shows. Stages: 0 kecambah (sprout), 1 tumbuh, 2 berbunga, 3 matang.
import { CROPS } from './config.js';
import { seasonOf } from './calendar.js';

export function cropDef(id) {
  return CROPS[id];
}

/** Bonus multiplier locked in when the seed is planted this season. */
export function seasonBonus(day, cropId) {
  const bonus = seasonOf(day).bonus[cropId];
  return bonus || 1;
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  const frac = bed.growth / CROPS[bed.crop].grow;
  if (frac >= 1) return 3;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}

export function isMature(bed) {
  return !!bed.crop && bed.growth >= CROPS[bed.crop].grow;
}

export const STAGE_LABEL = ['Kecambah', 'Tumbuh', 'Berbunga', 'Matang!'];
