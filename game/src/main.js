// Kebun Sari — boot and the one loop. The game moves between title, play and
// game-over screens; the garden canvas repaints every frame (season FX are
// animated). ?seed=N fixes the random pattern. ?shot=cover|start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot. &weather=<name>
// forces the day's weather for a shot (FX screenshots).
import { BEST_KEY } from './config.js';
import { newGame } from './state.js';
import { createInput } from './input.js';
import { drawGarden } from './render/garden.js';
import { drawCursor } from './render/cursor.js';
import { canvasDims, isPhoneLayout } from './render/geometry.js';
import { stageShot } from './shots.js';
import { endDay } from './day.js';
import { startFastForward, stopFastForward, updateFastForward } from './fastforward.js';
import { renderTopbar } from './ui/topbar.js';
import { renderShop } from './ui/shop.js';
import { renderBag } from './ui/bag.js';
import { renderCalStrip } from './ui/calendar.js';
import { openPopup, closePopup, showWarn, showSummary } from './ui/popups.js';
import { showBanner, showToast, announce } from './ui/feedback.js';
import { firstGesture, setMuted, updateWeatherSound } from './audio.js';
import { WEATHERS } from './weather.js';
import { rollPrices } from './market.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const { state, rng } = newGame(seed);
rollPrices(state, rng);

const game = {
  state, rng, cursor: null,
  holdSeed(id) {
    state.holding = id;
    if (id) state.tool = 'siram';
    const box = document.getElementById('inhand');
    if (id) {
      box.classList.remove('hidden');
      box.textContent = `🌱 Di tangan: ${id} — klik bedeng untuk menanam (Esc batal)`;
    } else box.classList.add('hidden');
  },
  selectTool(tool) {
    state.tool = tool;
    state.holding = null;
    document.getElementById('inhand').classList.add('hidden');
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('selected', b.dataset.tool === tool));
  },
  closePopup() { closePopup(game); },
  refresh() { refreshAll(); },
  banner(text, kind) { showBanner(game, text, kind); },
  toast(text) { showToast(game, text); },
  onDayAdvanced(result) {
    if (result.alerts.length > 0) {
      showWarn(game, result.alerts, () => {
        if (result.summary) showSummary(game, result.summary);
        refreshAll();
      });
    } else if (result.summary) {
      showSummary(game, result.summary);
    }
    if (result.ended) showGameOver();
    refreshAll();
  },
};

function refreshAll() {
  renderTopbar(game);
  renderCalStrip(game);
  renderShop(game);
  renderBag(game);
  updateWeatherSound(state);
}

function showGameOver() {
  state.screen = 'over';
  const won = state.won;
  document.getElementById('overTitle').textContent = won ? '🎉 Panen Raya Berhasil!' : '🌾 Setahun Berlalu';
  document.getElementById('finalCoins').textContent = `🪙 ${state.coins.toLocaleString('id-ID')} koin`;
  document.getElementById('finalStats').textContent =
    (won ? 'Target 10.000 koin tercapai! Kebun warungmu makmur.' : 'Target 10.000 koin belum tercapai — coba lagi musim depan!') +
    ` Tanam ${state.stats.planted} · panen ${state.stats.harvested} · jual ${state.stats.sold} · dapat ${state.stats.earned.toLocaleString('id-ID')} koin.`;
  document.getElementById('overOverlay').classList.remove('hidden');
  try {
    const best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    if (state.coins > best) window.localStorage.setItem(BEST_KEY, String(state.coins));
  } catch { /* storage off: best lasts this visit only */ }
  announce(game, `Permainan selesai. ${state.coins} koin.`);
}

function fitCanvas() {
  const dims = canvasDims();
  if (canvas.width !== dims.width || canvas.height !== dims.height) {
    canvas.width = dims.width;
    canvas.height = dims.height;
  }
}

function draw(time) {
  fitCanvas();
  drawGarden(ctx, state, time);
  drawCursor(ctx, game);
}

function runShot(name) {
  const scene = stageShot(name, game);
  // &weather=mendung|kemarau forces the staged day's weather, so each
  // weather's FX can be screenshotted (topbar label follows it too).
  const w = params.get('weather');
  if (w && WEATHERS.includes(w)) state.weather = w;
  refreshAll();
  document.getElementById('titleOverlay').classList.toggle('hidden', scene.screen !== 'title');
  if (scene.screen === 'over') {
    showGameOver();
  }
  // &popup=calendar stages the calendar popup open for its screenshot.
  if (params.get('popup') === 'calendar') openPopup(game, 'calendar');
  // The staged banner stays put for the screenshot (no hide timer in shots).
  if (state.banner) {
    const el = document.getElementById('bannerBox');
    el.textContent = state.banner.text;
    el.className = state.banner.kind === 'good' ? 'good' : '';
    el.classList.remove('hidden');
  }
  let painted = 0;
  function paint(time) {
    draw(time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(game, canvas);
  let last = performance.now();

  document.getElementById('startBtn').addEventListener('click', () => {
    firstGesture(state);
    state.screen = 'play';
    document.getElementById('titleOverlay').classList.add('hidden');
    announce(game, 'Berkebun dimulai. Beli benih, tanam, siram tiap hari.');
    refreshAll();
  });
  document.getElementById('restartBtn').addEventListener('click', () => {
    window.location.reload();
  });
  document.getElementById('endDayBtn').addEventListener('click', () => {
    if (state.screen !== 'play' || state.ff) return;
    const result = endDay(state, rng);
    game.onDayAdvanced(result);
  });
  document.getElementById('ff3').addEventListener('click', () => startFastForward(game, 3));
  document.getElementById('ff6').addEventListener('click', () => startFastForward(game, 6));
  document.getElementById('ff8').addEventListener('click', () => startFastForward(game, 8));
  document.getElementById('ffStop').addEventListener('click', () => stopFastForward(game));
  document.getElementById('seasonPill').addEventListener('click', () => {
    state.seasonInfoOpen = !state.seasonInfoOpen;
    refreshAll();
  });
  document.getElementById('muteBtn').addEventListener('click', () => {
    firstGesture(state);
    setMuted(state, !state.muted);
    refreshAll();
  });
  document.getElementById('helpBtn').addEventListener('click', () => openPopup(game, 'help'));
  document.getElementById('calBtn').addEventListener('click', () => {
    if (state.popup === 'calendar') closePopup(game);
    else openPopup(game, 'calendar');
  });
  document.getElementById('pricesBtn').addEventListener('click', () => openPopup(game, 'prices'));
  document.getElementById('popupClose').addEventListener('click', () => closePopup(game));
  document.getElementById('popup').addEventListener('click', (e) => {
    if (e.target.id === 'popup') closePopup(game);
  });
  document.querySelectorAll('.tool').forEach((b) => {
    b.addEventListener('click', () => { firstGesture(state); game.selectTool(b.dataset.tool); refreshAll(); });
  });
  document.querySelectorAll('.pbtn').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.popup === 'calendar' && state.popup === 'calendar') closePopup(game);
      else openPopup(game, b.dataset.popup);
    });
  });
  document.addEventListener('pointerdown', () => firstGesture(state), { once: true });
  window.addEventListener('resize', () => { fitCanvas(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.ff) stopFastForward(game);
  });

  refreshAll();
  announce(game, 'Kebun Sari. Tekan mulai untuk berkebun.');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(now - last, 250);
    last = now;
    if (state.screen === 'play' && state.ff) {
      updateFastForward(game, dt);
      refreshAll();
    }
    if (state.screen !== 'title') draw(now);
    else draw(now);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
