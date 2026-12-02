// Kebun Sari — every tuning number in one place. All prices, days and chances
// come from the locked design spec (design-notes.md); nothing here is invented.
export const START_COINS = 40;
export const TARGET_COINS = 10000;
export const TOTAL_DAYS = 365;
export const BED_COUNT = 6;
export const BAG_MAX = 10;
export const COMPOST_PRICE = 15;
export const COMPOST_USES = 3;
export const ULAT_CHANCE = 0.28;
export const WEED_CHANCE = 0.15;
export const WEED_CHANCE_PANEN = 0.3;
export const WEATHER_CHANGE_CHANCE = 0.15;
export const DRY_PER_NIGHT = 10;
export const DRY_PER_NIGHT_KEMARAU = 20;
export const FF_DAY_MS = 1500;
export const SICK_DAYS_TO_DIE = 2;

// Cheapest to most expensive — the one order for seeds, bag, prices and keys 1-5.
export const CROP_ORDER = ['kangkung', 'bayam', 'tomat', 'cabai', 'terong'];

export const CROPS = {
  kangkung: { name: 'Kangkung', seed: 10, sell: 30, grow: 3, unlock: 0, leaf: '#3f9e4d', dark: '#2b7a38', fruit: '#7ed957' },
  bayam: { name: 'Bayam', seed: 12, sell: 40, grow: 4, unlock: 0, leaf: '#4caf50', dark: '#2e7d32', fruit: '#c62828' },
  tomat: { name: 'Tomat', seed: 15, sell: 50, grow: 5, unlock: 200, leaf: '#388e3c', dark: '#1b5e20', fruit: '#e53935' },
  cabai: { name: 'Cabai', seed: 20, sell: 65, grow: 7, unlock: 500, leaf: '#2e7d32', dark: '#1b5e20', fruit: '#d32f2f' },
  terong: { name: 'Terong', seed: 30, sell: 105, grow: 9, unlock: 800, leaf: '#43a047', dark: '#2e7d32', fruit: '#7b1fa2' },
};

// Real calendar months, 365 days exactly.
export const MONTHS = [
  { name: 'Januari', days: 31 }, { name: 'Februari', days: 28 }, { name: 'Maret', days: 31 },
  { name: 'April', days: 30 }, { name: 'Mei', days: 31 }, { name: 'Juni', days: 30 },
  { name: 'Juli', days: 31 }, { name: 'Agustus', days: 31 }, { name: 'September', days: 30 },
  { name: 'Oktober', days: 31 }, { name: 'November', days: 30 }, { name: 'Desember', days: 31 },
];

// Six two-month season blocks. One month never holds two seasons.
export const SEASONS = [
  { id: 'hujan', name: 'Musim Hujan', from: 1, to: 59, months: 'Januari–Februari', bonus: { tomat: 1.3 }, note: 'Tomat +30% harga jual. Hujan sering turun — bedeng tetap basah.' },
  { id: 'kemarau', name: 'Musim Kemarau', from: 60, to: 120, months: 'Maret–April', bonus: { cabai: 1.4, terong: 1.4 }, note: 'Cabai & Terong +40% harga jual. Tanah cepat kering — siram tiap hari.' },
  { id: 'panen', name: 'Musim Panen', from: 121, to: 181, months: 'Mei–Juni', bonus: { kangkung: 1.4 }, note: 'Kangkung +40% harga jual. Gulma tumbuh lebih sering — siapkan Sabit.' },
  { id: 'semi', name: 'Musim Semi', from: 182, to: 243, months: 'Juli–Agustus', bonus: { bayam: 1.3 }, note: 'Bayam +30% harga jual. Cuaca bersahabat untuk semua tanaman.' },
  { id: 'hujan', name: 'Musim Hujan', from: 244, to: 304, months: 'September–Oktober', bonus: { tomat: 1.3 }, note: 'Tomat +30% harga jual. Hujan sering turun — bedeng tetap basah.' },
  { id: 'kemarau', name: 'Musim Kemarau', from: 305, to: 365, months: 'November–Desember', bonus: { cabai: 1.4, terong: 1.4 }, note: 'Cabai & Terong +40% harga jual. Tanah cepat kering — siram tiap hari.' },
];

// Monthly guideposts: total coins the player should hold by each month's end.
export const GUIDEPOSTS = [500, 1300, 2200, 3100, 4000, 4900, 5800, 6700, 7600, 8500, 9300, 10000];

export const MARKET_DAYS = [12, 13, 14, 15];
export const MARKET_MULT = 1.5;

export const PALETTE = {
  sky: '#ffe9c9', skyTop: '#fff3dd', soil: '#8a5a33', soilDark: '#6e4525', soilLight: '#a9743f',
  grass: '#7fb069', leaf: '#4c9a4c', cream: '#fdf3d8', panel: '#fff8e7', ink: '#4a2f1d',
  muted: '#8a6d4b', accent: '#c96f2e', red: '#c0392b', gold: '#d4a017',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const BEST_KEY = 'kebun-sari.best-coins';
