// Input: pointer (click/tap + PC drag), keyboard, tool selection.
// A bed click with a seed in hand ONLY plants — the holding check runs
// first, before any tool. A drop stamps a time; clicks within 600ms after
// a drop are ignored (Firefox sends a trailing click after a drop).
import { bedAt } from './render/geometry.js';
import { plantSeed, waterBed, harvestBed, cutWeed, removeUlat, applyCompost, clearWithered } from './beds.js';
import { isMature } from './crops.js';
import { sellPrice } from './market.js';

const DROP_GUARD_MS = 600;

export function createInput(game, canvas) {
  const { state } = game;
  let lastDropAt = 0;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function useToolOnBed(index) {
    const bed = state.beds[index];
    if (bed.withered) {
      const msg = clearWithered(state, index);
      if (msg) game.banner(msg, 'good');
      game.refresh();
      return;
    }
    let msg = null;
    let harvested = null;
    if (state.tool === 'siram') msg = waterBed(state, index);
    else if (state.tool === 'panen') {
      const res = harvestBed(state, index);
      if (typeof res === 'string') msg = res;
      else if (res) harvested = res;
    } else if (state.tool === 'sabit') msg = cutWeed(state, index);
    else if (state.tool === 'tangan') msg = removeUlat(state, index);
    else if (state.tool === 'kompos') msg = applyCompost(state, index);
    if (harvested) {
      const price = sellPrice(state, harvested.crop, harvested.bonus);
      game.banner(`PANEN! ${harvested.crop} masuk Tas — jual ~${price} koin`, 'good');
    } else if (msg) {
      game.toast(msg);
    }
    game.refresh();
  }

  function clickBed(event) {
    if (state.screen !== 'play' || state.ff) return;
    if (Date.now() - lastDropAt < DROP_GUARD_MS) return;
    const p = canvasPoint(event);
    const index = bedAt(p.x, p.y);
    if (index < 0) return;
    // Holding a seed? Plant ONLY — no tool fires with it.
    if (state.holding) {
      const msg = plantSeed(state, game.rng, index, state.holding);
      if (msg) game.toast(msg);
      if ((state.seeds[state.holding] || 0) <= 0) game.holdSeed(null);
      game.refresh();
      return;
    }
    useToolOnBed(index);
  }

  canvas.addEventListener('pointerdown', (event) => {
    game.cursor = canvasPoint(event);
  });
  canvas.addEventListener('pointermove', (event) => {
    game.cursor = canvasPoint(event);
  });
  canvas.addEventListener('pointerleave', () => {
    game.cursor = null;
  });
  canvas.addEventListener('click', clickBed);

  // PC drag: drag a seed from the shop/bag onto the dirt.
  canvas.addEventListener('dragover', (event) => event.preventDefault());
  canvas.addEventListener('drop', (event) => {
    event.preventDefault();
    if (state.screen !== 'play' || state.ff) return;
    const cropId = event.dataTransfer.getData('text/kebun-seed');
    if (!cropId) return;
    lastDropAt = Date.now();
    const p = canvasPoint(event);
    const index = bedAt(p.x, p.y);
    if (index < 0) return;
    if ((state.seeds[cropId] || 0) <= 0) { game.toast('Tidak ada benih itu di tas.'); return; }
    const msg = plantSeed(state, game.rng, index, cropId);
    if (msg) game.toast(msg);
    game.refresh();
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.repeat) return;
    const seedKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'];
    const seedIndex = seedKeys.indexOf(event.code);
    if (seedIndex >= 0) {
      const id = ['kangkung', 'bayam', 'tomat', 'cabai', 'terong'][seedIndex];
      if ((state.seeds[id] || 0) > 0) game.holdSeed(id);
      else game.toast(`Tidak ada benih ${id} di tas — beli dulu.`);
      game.refresh();
      return;
    }
    if (event.code === 'KeyW') game.selectTool('siram');
    else if (event.code === 'KeyC') game.selectTool('panen');
    else if (event.code === 'KeyS') game.selectTool('sabit');
    else if (event.code === 'KeyK') game.selectTool('kompos');
    else if (event.code === 'KeyU') game.selectTool('tangan');
    else if (event.code === 'Escape') {
      if (state.popup) game.closePopup();
      else game.holdSeed(null);
    }
    game.refresh();
  });

  // Make shop/bag seed elements draggable (PC).
  document.addEventListener('dragstart', (event) => {
    const seedEl = event.target.closest('[data-seed]');
    if (!seedEl) return;
    event.dataTransfer.setData('text/kebun-seed', seedEl.dataset.seed);
    game.holdSeed(seedEl.dataset.seed);
  });

  return { useToolOnBed };
}
