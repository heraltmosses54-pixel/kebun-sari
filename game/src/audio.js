// Sound: WebAudio synthesis only — no audio files, no network. A soft pad
// loop for the background, rain noise on hujan days, soft wind on kemarau
// days. Starts on the first click/tap (browsers block autoplay); the 🔊
// button toggles mute. Volumes quiet by design.
let ctx = null;
let master = null;
let padNodes = null;
let weatherNodes = null;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.1;
  master.connect(ctx.destination);
  return ctx;
}

function makeNoiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function startPad() {
  if (padNodes || !ctx) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.5;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  gain.connect(filter);
  filter.connect(master);
  const oscs = [220, 277.18, 329.63].map((freq) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    o.connect(gain);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.2;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
  padNodes = { oscs, lfo, gain };
}

function stopWeather() {
  if (!weatherNodes) return;
  try { weatherNodes.src.stop(); } catch { /* already stopped */ }
  weatherNodes = null;
}

/** Rain or wind noise following the day's weather; volume per season. */
export function updateWeatherSound(state) {
  if (!ctx || state.muted) { stopWeather(); return; }
  const want = state.weather === 'hujan' ? 'rain' : state.weather === 'kemarau' ? 'wind' : null;
  if (!want) { stopWeather(); return; }
  if (weatherNodes && weatherNodes.kind === want) return;
  stopWeather();
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(2);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = want === 'rain' ? 'bandpass' : 'lowpass';
  filter.frequency.value = want === 'rain' ? 1200 : 400;
  const gain = ctx.createGain();
  gain.gain.value = want === 'rain' ? 0.35 : 0.18;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  weatherNodes = { src, kind: want };
}

/** First gesture: start the pad (and weather) so sound exists after a tap. */
export function firstGesture(state) {
  if (!ensureCtx()) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (!state.muted) startPad();
  updateWeatherSound(state);
}

export function setMuted(state, muted) {
  state.muted = muted;
  if (!ctx) return;
  master.gain.value = muted ? 0 : 0.1;
  if (muted) stopWeather();
  else { startPad(); updateWeatherSound(state); }
}
