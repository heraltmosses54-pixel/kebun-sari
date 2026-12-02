// Weather: it PERSISTS from yesterday. Each new day has a 15% chance to change
// to a different weather, picked season-weighted. Rain/sun effects follow the
// DAY's actual weather, never the season alone.
import { WEATHER_CHANGE_CHANCE } from './config.js';

export const WEATHERS = ['cerah', 'hujan', 'kemarau', 'mendung'];
export const WEATHER_LABEL = { cerah: 'Cerah ☀️', hujan: 'Hujan 🌧️', kemarau: 'Kemarau 🏜️', mendung: 'Mendung ☁️' };

function weightsFor(seasonId) {
  if (seasonId === 'hujan') return { hujan: 0.5, mendung: 0.2, cerah: 0.2, kemarau: 0.1 };
  if (seasonId === 'kemarau') return { kemarau: 0.5, cerah: 0.3, mendung: 0.15, hujan: 0.05 };
  return { cerah: 0.4, hujan: 0.25, kemarau: 0.2, mendung: 0.15 };
}

function pickWeighted(rng, weights, exclude) {
  const entries = Object.entries(weights).filter(([w]) => w !== exclude);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [w, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return w;
  }
  return entries[entries.length - 1][0];
}

/** Tomorrow's weather: usually the same as today, sometimes a new one. */
export function rollWeather(rng, seasonId, today) {
  if (rng() >= WEATHER_CHANGE_CHANCE) return today;
  return pickWeighted(rng, weightsFor(seasonId), today);
}

/** First day of the year starts clear. */
export function firstWeather() {
  return 'cerah';
}
