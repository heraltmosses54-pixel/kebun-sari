// Feedback: harvest banners with exact numbers ("PANEN! +120", "JUAL +315"),
// toasts for blocked actions, and the day's status line. Every failure names
// its cause and its number, and shows the fix.
export function showBanner(game, text, kind) {
  const { state } = game;
  state.banner = { text, kind: kind || 'info' };
  const el = document.getElementById('bannerBox');
  el.textContent = text;
  el.className = kind === 'good' ? 'good' : '';
  el.classList.remove('hidden');
  clearTimeout(game._bannerTimer);
  game._bannerTimer = setTimeout(() => {
    el.classList.add('hidden');
    state.banner = null;
  }, 2600);
}

export function showToast(game, text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(game._toastTimer);
  game._toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

export function announce(game, text) {
  document.getElementById('status').textContent = text;
}
