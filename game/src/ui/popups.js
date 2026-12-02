// Popups: calendar / bag / shop / prices / help (phone + PC versions),
// the warning popup (alerts first, summary after it closes) and the day
// summary popup. Popups close by tapping outside the box or the X.
import { renderCalendar } from './calendar.js';
import { renderBag, priceRows } from './bag.js';
import { renderShop } from './shop.js';
import { isMarketDay, longDate, seasonOf } from '../calendar.js';

export function openPopup(game, type) {
  const { state } = game;
  state.popup = type;
  const popup = document.getElementById('popup');
  const title = document.getElementById('popupTitle');
  const body = document.getElementById('popupBody');
  popup.classList.remove('hidden');
  if (type === 'calendar') {
    title.textContent = '📅 Kalender Musim';
    body.innerHTML = '<div id="popup-calendar"></div><div id="popup-calLegend"></div>';
    // Render straight into the popup's own containers.
    renderCalendar(game, document.getElementById('popup-calendar'), document.getElementById('popup-calLegend'));
  } else if (type === 'bag') {
    title.textContent = '🎒 Tas';
    body.innerHTML = '<div id="popup-bagCols"></div><button id="popupSellBtn" class="primary">💰 Jual Isi Tas</button>';
    body.querySelector('#popupSellBtn').onclick = () => {
      document.getElementById('sellBtn').click();
      closePopup(game);
    };
    renderBagInto(game, body.querySelector('#popup-bagCols'));
  } else if (type === 'shop') {
    title.textContent = '🌱 Beli Bibit';
    body.innerHTML = '<div id="popup-shopGrid"></div>';
    renderShopInto(game, body.querySelector('#popup-shopGrid'));
  } else if (type === 'prices') {
    title.textContent = '💰 Harga Pasar Hari Ini';
    body.innerHTML = (isMarketDay(state.day)
      ? '<p><b>🛒 Hari Pasar!</b> Semua harga ×1,5 hari ini.</p>'
      : '<p>Hari biasa. Hari Pasar berikutnya tanggal 12–15.</p>')
      + priceRows(state);
  } else if (type === 'help') {
    title.textContent = '❓ Cara main';
    body.innerHTML = helpHtml(window.innerWidth <= 900);
  }
}

function renderBagInto(game, el) {
  const { state } = game;
  el.innerHTML = '<div id="bagCols"><div class="bagcol"><h3>🌱 Benih</h3><div id="bagSeeds"></div></div>' +
    '<div class="bagcol"><h3>🥕 Hasil</h3><div id="bagHarvest"></div></div>' +
    '<div class="bagcol"><h3>🍂 Kompos</h3><div id="bagCompost"></div></div></div>';
  const seedsEl = el.querySelector('#bagSeeds');
  const harvestEl = el.querySelector('#bagHarvest');
  const compostEl = el.querySelector('#bagCompost');
  // Temporarily point the shared renderers at the popup's nodes.
  const real = [document.getElementById('bagSeeds'), document.getElementById('bagHarvest'), document.getElementById('bagCompost')];
  real[0].id = 'sb-seeds'; real[1].id = 'sb-harvest'; real[2].id = 'sb-compost';
  seedsEl.id = 'bagSeeds'; harvestEl.id = 'bagHarvest'; compostEl.id = 'bagCompost';
  renderBag(game);
  seedsEl.id = 'pb-seeds'; harvestEl.id = 'pb-harvest'; compostEl.id = 'pb-compost';
  real[0].id = 'bagSeeds'; real[1].id = 'bagHarvest'; real[2].id = 'bagCompost';
}

function renderShopInto(game, el) {
  const real = document.getElementById('shopGrid');
  real.id = 'sb-shopGrid';
  el.id = 'shopGrid';
  renderShop(game);
  el.id = 'pb-shopGrid';
  real.id = 'shopGrid';
}

export function closePopup(game) {
  game.state.popup = null;
  document.getElementById('popup').classList.add('hidden');
}

function helpHtml(isPhone) {
  if (isPhone) {
    return `<p><b>Tujuan:</b> kumpulkan 10.000 koin dalam 365 hari.</p>
    <p>1. Ketuk benih di <b>Beli Bibit</b> atau <b>Tas</b> → benih di tangan → ketuk bedeng untuk menanam.</p>
    <p>2. <b>Siram</b> tiap hari — tanah kering membuat tanaman layu.</p>
    <p>3. <b>Panen</b> saat tanaman MATANG (Celurit). Hasil masuk Tas, jual dari Tas.</p>
    <p>4. <b>Sabit</b> memotong gulma · <b>Tangan</b> mengusir ulat · <b>Kompos</b> menyembuhkan tanaman sakit.</p>
    <p>5. Jual di <b>Hari Pasar</b> (tanggal 12–15) — harga ×1,5!</p>
    <p>Kalender, Tas, Beli Bibit, dan Harga Pasar dibuka dari tombol di bawah kebun.</p>`;
  }
  return `<p><b>Tujuan:</b> kumpulkan 10.000 koin dalam 365 hari.</p>
  <p>1. Klik benih di <b>Beli Bibit</b> (beli + pegang) atau di <b>Tas</b> (pegang) → klik bedeng untuk menanam. Bisa juga drag benih ke bedeng.</p>
  <p>2. <b>Siram (W)</b> tiap hari — tanah kering membuat tanaman layu.</p>
  <p>3. <b>Panen (C)</b> saat tanaman MATANG. Hasil masuk Tas, jual dari Tas.</p>
  <p>4. <b>Sabit (S)</b> memotong gulma · <b>Tangan (U)</b> mengusir ulat · <b>Kompos (K)</b> menyembuhkan tanaman sakit.</p>
  <p>5. Jual di <b>Hari Pasar</b> (tanggal 12–15) — harga ×1,5! Musim memberi bonus +30–40% untuk satu tanaman.</p>
  <p>⏩ Lewati hari dengan tombol +3/+6/+8 — berhenti otomatis kalau ada peringatan. Esc batal / tutup popup.</p>`;
}

/** Warning popup: alerts first. The day summary appears only after it closes. */
export function showWarn(game, alerts, onClose) {
  const { state } = game;
  state.warnQueue = alerts;
  const warn = document.getElementById('warn');
  document.getElementById('warnBody').innerHTML = alerts.map((a) => `<p>${a}</p>`).join('');
  warn.classList.remove('hidden');
  document.getElementById('warnOk').onclick = () => {
    warn.classList.add('hidden');
    if (onClose) onClose();
  };
}

/** Day summary popup, shown after warnings (or directly when none). */
export function showSummary(game, summary) {
  const { state } = game;
  if (!summary) return;
  document.getElementById('sumTitle').textContent = `Ringkasan — ${longDate(summary.day - 1)}`;
  document.getElementById('sumBody').innerHTML =
    `<p>🌤️ ${summary.weather} · ${summary.season} · 🪙 ${state.coins.toLocaleString('id-ID')} koin</p>` +
    summary.lines.map((l) => `<p>${l}</p>`).join('') +
    `<p style="color:#8a6d4b">Target ${summary.date.split(' ')[1]}: ${summary.guidepost.toLocaleString('id-ID')} koin.</p>`;
  document.getElementById('summary').classList.remove('hidden');
  document.getElementById('sumOk').onclick = () => {
    document.getElementById('summary').classList.add('hidden');
  };
}
