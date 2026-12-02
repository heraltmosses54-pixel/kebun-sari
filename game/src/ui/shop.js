// Beli Bibit: seeds as a 2x3 grid (5 seeds + Kompos). Click a seed to buy
// one and hold it; locked crops show their coin gate. Keys 1-5 hold a seed
// from the bag instead (no purchase).
import { CROP_ORDER, CROPS } from '../config.js';
import { buySeed } from '../market.js';
import { buyCompost } from '../beds.js';

const SEED_ICON = { kangkung: '🥬', bayam: '🥬', tomat: '🍅', cabai: '🌶️', terong: '🍆' };
export function seedIcon(id) { return SEED_ICON[id] || '🌱'; }

function seedDesc(id) {
  const c = CROPS[id];
  return `Panen ${c.grow} hari · Benih ${c.seed} · Jual ${c.sell}`;
}

export function renderShop(game) {
  const { state } = game;
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const cell = document.createElement('div');
    const locked = !state.unlocked[id];
    cell.className = 'shopcell' + (locked ? ' locked' : '');
    cell.innerHTML = `<span class="sicon">${seedIcon(id)}</span><span class="sname">${c.name}</span>` +
      (locked
        ? `<span class="sdesc">Dibuka ${c.unlock} koin · ${seedDesc(id)}</span>`
        : `<span class="sdesc">${seedDesc(id)}</span>`);
    if (!locked) {
      cell.draggable = true;
      cell.dataset.seed = id;
      cell.addEventListener('click', () => {
        const err = buySeed(state, id);
        if (err) { game.toast(err); return; }
        game.holdSeed(id);
        game.refresh();
      });
    }
    grid.appendChild(cell);
  }
  // Kompos cell: buy once (15 koin) = 3 uses.
  const k = document.createElement('div');
  k.className = 'shopcell';
  k.innerHTML = `<span class="sicon">🍂</span><span class="sname">Kompos</span>` +
    `<span class="sdesc">+ Kompos ×3 (15) · punya ${state.compost}</span>`;
  k.addEventListener('click', () => {
    const err = buyCompost(state);
    if (err) game.toast(err);
    else game.banner('Kompos +3! Klik bedeng dengan alat Kompos untuk memakai.', 'info');
    game.refresh();
  });
  grid.appendChild(k);
}
