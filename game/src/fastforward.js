// Fast-forward: skip +3 / +6 / +8 days, one day every ~1.5 seconds, so the
// player SEES every day pass — plants grow, moisture bars drop, pests appear.
// The skip STOPS the moment an alert happens, so nothing dies silently.
// While skipping, everything else is locked except the Batal button.
import { FF_DAY_MS } from './config.js';
import { endDay } from './day.js';

export function startFastForward(game, days) {
  if (game.state.ff) return;
  game.state.ff = { remaining: days, timer: 0 };
}

export function stopFastForward(game) {
  game.state.ff = null;
}

/** Called every frame with dt in ms. Returns 'alert' when the skip stopped. */
export function updateFastForward(game, dtMs) {
  const ff = game.state.ff;
  if (!ff) return null;
  ff.timer += dtMs;
  if (ff.timer < FF_DAY_MS) return null;
  ff.timer -= FF_DAY_MS;
  ff.remaining -= 1;
  const result = endDay(game.state, game.rng);
  game.onDayAdvanced(result);
  if (result.alerts.length > 0) {
    stopFastForward(game);
    return 'alert';
  }
  if (result.ended || ff.remaining <= 0) {
    stopFastForward(game);
    return 'done';
  }
  return null;
}
