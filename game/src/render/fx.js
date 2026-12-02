// Season + weather FX on the garden canvas. Rain, sun, clouds and dust
// follow the DAY's actual weather; golden leaves (Panen) and petals (Semi)
// follow the season.
import { seasonOf } from '../calendar.js';

function seeded(i, t) {
  const s = Math.sin(i * 127.1 + t * 0.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Weather FX (hujan rain, cerah sun in Kemarau, mendung clouds, kemarau
 * dust) plus season FX (Panen leaves, Semi petals). */
export function drawSeasonFx(ctx, state, time, width, height) {
  const season = seasonOf(state.day);
  const t = time / 1000;
  if (state.weather === 'hujan') {
    ctx.strokeStyle = 'rgba(90, 140, 200, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i += 1) {
      const x = (seeded(i, 0) * width + t * 60) % width;
      const y = (seeded(i, 1) * height + t * 260) % height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 16);
      ctx.stroke();
    }
  }
  if (state.weather === 'cerah' && season.id === 'kemarau') {
    // Bright sun + warm golden tint.
    ctx.fillStyle = 'rgba(255, 200, 90, 0.10)';
    ctx.fillRect(0, 0, width, height);
    const sx = width - 90;
    const sy = 70;
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.8)';
    ctx.lineWidth = 3;
    for (let a = 0; a < 8; a += 1) {
      const ang = (a / 8) * Math.PI * 2 + t * 0.1;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(ang) * 32, sy + Math.sin(ang) * 32);
      ctx.lineTo(sx + Math.cos(ang) * 42, sy + Math.sin(ang) * 42);
      ctx.stroke();
    }
  }
  if (state.weather === 'mendung') {
    // Light cool-grey tint + soft clouds drifting slowly across the garden.
    ctx.fillStyle = 'rgba(110, 125, 145, 0.10)';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 4; i += 1) {
      const cx = ((seeded(i, 7) * width + t * 9) % (width + 260)) - 130;
      const cy = 80 + seeded(i, 8) * (height - 220);
      ctx.fillStyle = 'rgba(205, 212, 220, 0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 95, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 55, cy + 10, 60, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 58, cy + 8, 62, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.weather === 'kemarau') {
    // Dusty warm haze + dust motes rising + faint heat wisps.
    ctx.fillStyle = 'rgba(214, 164, 80, 0.12)';
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 18; i += 1) {
      const x = seeded(i, 9) * width + Math.sin(t * 0.5 + i * 1.7) * 10;
      const y = (((seeded(i, 10) * height - t * 14) % height) + height) % height;
      ctx.fillStyle = 'rgba(222, 184, 120, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + seeded(i, 11) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.20)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const bx = seeded(i, 12) * width;
      const by = height - 60 - seeded(i, 13) * 140;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.bezierCurveTo(bx + 14, by - 30, bx - 14, by - 60, bx + 6, by - 95);
      ctx.stroke();
    }
  }
  if (season.id === 'panen') {
    // Golden leaves drifting down.
    for (let i = 0; i < 14; i += 1) {
      const x = (seeded(i, 2) * width + Math.sin(t * 0.8 + i) * 24 + width) % width;
      const y = (seeded(i, 3) * height + t * 22) % height;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(seeded(i, 4) * Math.PI + t * 0.5);
      ctx.fillStyle = 'rgba(212, 160, 23, 0.75)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  if (season.id === 'semi') {
    // Soft petals drifting.
    for (let i = 0; i < 12; i += 1) {
      const x = (seeded(i, 5) * width + Math.sin(t * 0.6 + i * 2) * 30 + width) % width;
      const y = (seeded(i, 6) * height + t * 16) % height;
      ctx.fillStyle = 'rgba(244, 190, 200, 0.8)';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 3.5, Math.sin(t + i) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
