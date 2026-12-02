// Tas (bag): the ONE place to see what you own — seed icons (click to hold),
// harvested vegetables (xN/10), and kompos (remaining uses, click to use).
// Harvest still goes into the bag first, then you sell it from here.
import { CROP_ORDER, CROPS, BAG_MAX } from '../config.js';
import { sellBag, listPrice } from '../market.js';
import { seedIcon } from './shop.js';

export function renderBag(game) {
  const { state } = game;
  const seedsEl = document.getElementById('bagSeeds');
  const harvestEl = document.getElementById('bagHarvest');
  const compostEl = document.getElementById('bagCompost');
  seedsEl.innerHTML = '';
  harvestEl.innerHTML = '';
  compostEl.innerHTML = '';
  for (const id of CROP_ORDER) {
    const n = state.seeds[id] || 0;
    const item = document.createElement('div');
    item.className = 'bagitem' + (n === 0 ? ' empty' : '');
    item.innerHTML = `<span class="bicon">${seedIcon(id)}</span><span class="bcount">${n} benih</span>`;
    if (n > 0) {
      item.draggable = true;
      item.dataset.seed = id;
      item.addEventListener('click', () => { game.holdSeed(id); game.refresh(); });
    }
    seedsEl.appendChild(item);
    const h = state.bag[id] || 0;
    const hv = document.createElement('div');
    hv.className = 'bagitem' + (h === 0 ? ' empty' : '');
    hv.innerHTML = `<span class="bicon">${seedIcon(id)}</span><span class="bcount">${h}/${BAG_MAX}</span>`;
    harvestEl.appendChild(hv);
  }
  const comp = document.createElement('div');
  comp.className = 'bagitem' + (state.compost === 0 ? ' empty' : '');
  comp.innerHTML = `<span class="bicon">🍂</span><span class="bcount">×${state.compost}</span>`;
  if (state.compost > 0) comp.addEventListener('click', () => { game.selectTool('kompos'); game.refresh(); });
  compostEl.appendChild(comp);
  const total = CROP_ORDER.reduce((s, id) => s + (state.seeds[id] || 0) + (state.bag[id] || 0), 0);
  document.getElementById('bagCount').textContent = total > 0 ? `(${total})` : '';
  const sellBtn = document.getElementById('sellBtn');
  sellBtn.onclick = () => {
    const res = sellBag(state);
    if (res.count === 0) game.toast('Tas kosong — belum ada hasil untuk dijual.');
    else game.banner(`JUAL +${res.total} koin! (${res.count} hasil)`, 'good');
    game.refresh();
  };
}

/** One-line price list for the Harga Pasar popup. */
export function priceRows(state) {
  return CROP_ORDER.map((id) => {
    const c = CROPS[id];
    const price = listPrice(state, id);
    const trend = state.wobble[id] >= 1.15 ? '📈' : state.wobble[id] <= 0.9 ? '📉' : '➖';
    return `<div>${seedIcon(id)} <b>${c.name}</b> — jual ${price} koin ${trend} <span style="color:#8a6d4b">(benih ${c.seed} · panen ${c.grow} hari)</span></div>`;
  }).join('');
}
