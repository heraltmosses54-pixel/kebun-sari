// Garden canvas: green land, soil mounds, bed tags, moisture bars, status lines.
// Flat vector, warm earth palette. The beds are the hero — nothing covers them.
// The whole land is grass; the dirt mounds sit ON it, never floating.
import { PALETTE, CROPS } from '../config.js';
import { createRandom } from '../random.js';
import { bedRect, canvasDims } from './geometry.js';
import { drawPlant, drawWeed, drawUlat } from './plants.js';
import { drawSeasonFx } from './fx.js';
import { stageOf, STAGE_LABEL, isMature } from '../crops.js';
import { dateOf, seasonOf, shortDate } from '../calendar.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMound(ctx, r) {
  const { x, y, w, crest, base } = r;
  // Ground shadow under the mound.
  ctx.fillStyle = 'rgba(90, 60, 30, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, base + 8, w / 2 - 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mound body: wavy top edge, curved sides, crest highlight.
  ctx.fillStyle = PALETTE.soil;
  ctx.beginPath();
  ctx.moveTo(x + 8, base);
  ctx.quadraticCurveTo(x + w * 0.25, crest - 6, x + w / 2, crest);
  ctx.quadraticCurveTo(x + w * 0.75, crest - 6, x + w - 8, base);
  ctx.quadraticCurveTo(x + w / 2, base + 10, x + 8, base);
  ctx.closePath();
  ctx.fill();
  // Furrows following the mound curve.
  ctx.strokeStyle = PALETTE.soilDark;
  ctx.lineWidth = 2;
  for (const fx of [0.3, 0.5, 0.7]) {
    ctx.beginPath();
    ctx.moveTo(x + w * fx - 14, base - 4);
    ctx.quadraticCurveTo(x + w * fx, crest + 12, x + w * fx + 14, base - 4);
    ctx.stroke();
  }
  // Crest highlight.
  ctx.strokeStyle = PALETTE.soilLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, crest + 4);
  ctx.quadraticCurveTo(x + w / 2, crest - 2, x + w * 0.72, crest + 4);
  ctx.stroke();
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const r = bedRect(index);
  // Bed tag above the mound.
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  roundRect(ctx, r.x + 8, r.y + 4, 92, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px ' + '"Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Bedeng ${index + 1}`, r.x + 16, r.y + 15);
  // Crop + stage status, top-right.
  if (bed.crop) {
    const label = `${CROPS[bed.crop].name} · ${bed.withered ? 'LAYU' : bed.sick > 0 ? 'SAKIT!' : isMature(bed) ? 'MATANG!' : STAGE_LABEL[stageOf(bed)]}`;
    ctx.fillStyle = bed.withered ? '#7f8c8d' : bed.sick > 0 ? '#c0392b' : isMature(bed) ? '#9a6b00' : '#4a2f1d';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(label, r.x + r.w - 10, r.y + 15);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Kosong — klik tanam', r.x + r.w - 10, r.y + 15);
    ctx.textAlign = 'left';
  }
  drawMound(ctx, r);
  // Plant rooted INTACT to the dirt, growing upward from the crest.
  if (bed.crop) drawPlant(ctx, r, bed);
  if (bed.weed) drawWeed(ctx, r);
  if (bed.ulat) drawUlat(ctx, r);
  // Moisture bar below the mound.
  const barY = r.base + 16;
  ctx.fillStyle = '#e8dcc3';
  roundRect(ctx, r.x + 14, barY, r.w - 28, 9, 4);
  ctx.fill();
  const moistColor = bed.moisture > 50 ? '#4a90d9' : bed.moisture > 20 ? '#d4a017' : '#c0392b';
  ctx.fillStyle = moistColor;
  if (bed.moisture > 0) {
    roundRect(ctx, r.x + 14, barY, Math.max(10, (r.w - 28) * bed.moisture / 100), 9, 4);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillText(`💧 ${Math.round(bed.moisture)}%`, r.x + 14, barY + 22);
  if (bed.ulat) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('ULAT! pakai Tangan (U)', r.x + 14, barY + 38);
  }
  if (bed.weed && !bed.ulat) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('GULMA! potong dengan Sabit (S)', r.x + 14, barY + 38);
  }
}

// Grass tufts, leaves and tiny flowers scattered on the GREEN land only —
// never on the dirt. Fixed seed per draw, so the pattern is identical every
// frame and every run. Skips the beds (expanded 6px), the title band and
// the mini-date box.
function drawGroundDetail(ctx, width, height) {
  const rng = createRandom(987654321);
  const beds = [0, 1, 2, 3, 4, 5].map((i) => bedRect(i));
  const onBed = (x, y) => beds.some((r) => x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y - 6 && y <= r.y + r.h + 6);
  const onDateBox = (x, y) => x > width - 132 && y < 62;
  const spots = [];
  let guard = 0;
  while (spots.length < 60 && guard < 600) {
    guard += 1;
    const x = 10 + rng() * (width - 20);
    const y = 70 + rng() * (height - 80);
    if (onBed(x, y) || onDateBox(x, y)) continue;
    spots.push({ x, y });
  }
  spots.forEach((s, i) => {
    if (i < 40) {
      // Grass tuft: three blades, darker green.
      ctx.strokeStyle = '#5d9448';
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-4, -9], [0, -12], [4, -9]]) {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + dx, s.y + dy);
        ctx.stroke();
      }
    } else if (i < 52) {
      // Fallen leaf.
      ctx.fillStyle = '#4c9a4c';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 5, 3, 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Tiny flower: four white petals, gold centre.
      ctx.fillStyle = '#fff8e7';
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
        ctx.beginPath();
        ctx.arc(s.x + dx, s.y + dy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d4a017';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function drawGarden(ctx, state, time) {
  const { width, height } = canvasDims();
  // The whole land is green grass.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, width, height);
  drawGroundDetail(ctx, width, height);
  // Title lines on a cream plaque (like the bed tags), so they stay readable on green.
  const d = dateOf(state.day);
  const titleText = `🌿 Kebun Sari — ${d.monthDay} ${d.monthName}`;
  const subText = `${seasonOf(state.day).name} · Hari ${state.day}/365 · Target 10.000 koin`;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  const titleW = ctx.measureText(titleText).width;
  ctx.font = '14px "Trebuchet MS", sans-serif';
  const subW = ctx.measureText(subText).width;
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 14, 8, Math.ceil(Math.max(titleW, subW)) + 28, 58, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(titleText, 24, 34);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#8a6d4b';
  ctx.fillText(subText, 24, 56);
  // Mini date at the garden's top-right corner.
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  roundRect(ctx, width - 118, 14, 96, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(shortDate(state.day), width - 70, 34);
  ctx.textAlign = 'left';
  // Beds.
  for (let i = 0; i < 6; i += 1) drawBed(ctx, state, i);
  // Season FX on top of the garden.
  drawSeasonFx(ctx, state, time, width, height);
}
