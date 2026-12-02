// Plants, weeds and ulat — flat vector, each crop recognisable at every
// stage. Plants root in the middle of the mound and grow upward from it.
import { CROPS } from '../config.js';
import { stageOf } from '../crops.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.22, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Leaf vein: one thin dark line down each leaf.
  ctx.strokeStyle = 'rgba(0, 60, 0, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len + 2);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, yBase, height, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + 3, yBase - height * 0.6, x, yBase - height);
  ctx.stroke();
  // Stem highlight: one thin white stroke.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 2, yBase - 4);
  ctx.quadraticCurveTo(x + 1, yBase - height * 0.6, x - 2, yBase - height + 4);
  ctx.stroke();
}

function flower(ctx, x, y) {
  ctx.fillStyle = '#fff8e7';
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw one plant at its stage, rooted at the mound crest. */
export function drawPlant(ctx, r, bed) {
  const def = CROPS[bed.crop];
  const cx = r.x + r.w / 2;
  const baseY = r.plantY + 2;
  // Plants drawn 1.55x so a full bed reads full, not a sprout on a hill.
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(1.55, 1.55);
  ctx.translate(-cx, -baseY);
  drawPlantBody(ctx, r, bed, def, cx, baseY);
  ctx.restore();
}

function drawPlantBody(ctx, r, bed, def, cx, baseY) {
  const stage = bed.withered ? -1 : stageOf(bed);
  if (stage === -1) {
    // Withered: brown drooping stem.
    ctx.strokeStyle = '#8a6d4b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 8, baseY - 14, cx + 2, baseY - 22);
    ctx.stroke();
    leaf(ctx, cx + 4, baseY - 14, 12, 2.4, '#a0825a');
    leaf(ctx, cx - 2, baseY - 20, 10, -2.2, '#a0825a');
    return;
  }
  if (stage === 0) {
    // Kecambah: soil bump + curved stem + top bud.
    ctx.fillStyle = '#6e4525';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    stem(ctx, cx, baseY, 16, def.dark);
    ctx.fillStyle = def.leaf;
    ctx.beginPath();
    ctx.arc(cx, baseY - 18, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    // Tumbuh: taller stem, leaves, top bud.
    stem(ctx, cx, baseY, 34, def.dark);
    leaf(ctx, cx, baseY - 12, 20, -0.9, def.leaf);
    leaf(ctx, cx, baseY - 20, 20, 0.9, def.leaf);
    leaf(ctx, cx, baseY - 28, 16, -0.4, def.dark);
    ctx.fillStyle = def.leaf;
    ctx.beginPath();
    ctx.arc(cx, baseY - 36, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 2) {
    // Berbunga: full leaves + 5-petal flowers with orange centres.
    stem(ctx, cx, baseY, 52, def.dark);
    leaf(ctx, cx, baseY - 14, 26, -1.0, def.leaf);
    leaf(ctx, cx, baseY - 24, 26, 1.0, def.leaf);
    leaf(ctx, cx, baseY - 34, 22, -0.5, def.dark);
    leaf(ctx, cx, baseY - 42, 20, 0.6, def.leaf);
    flower(ctx, cx - 8, baseY - 50);
    flower(ctx, cx + 9, baseY - 56);
    return;
  }
  // Matang: full plant + the crop's fruit, and a golden glow ring.
  ctx.fillStyle = 'rgba(212, 160, 23, 0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 34, 42, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  stem(ctx, cx, baseY, 56, def.dark);
  leaf(ctx, cx, baseY - 16, 28, -1.0, def.leaf);
  leaf(ctx, cx, baseY - 26, 28, 1.0, def.leaf);
  leaf(ctx, cx, baseY - 38, 24, -0.5, def.dark);
  leaf(ctx, cx, baseY - 46, 22, 0.6, def.leaf);
  ctx.fillStyle = def.fruit;
  if (bed.crop === 'tomat') {
    for (const [fx, fy, fr] of [[-12, -52, 8], [10, -58, 8], [0, -44, 7]]) {
      ctx.beginPath(); ctx.arc(cx + fx, baseY + fy, fr, 0, Math.PI * 2); ctx.fill();
    }
  } else if (bed.crop === 'cabai') {
    for (const [fx, fy] of [[-12, -50], [10, -56], [0, -42]]) {
      ctx.beginPath(); ctx.ellipse(cx + fx, baseY + fy, 4, 10, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (bed.crop === 'terong') {
    for (const [fx, fy] of [[-12, -50], [10, -56]]) {
      ctx.beginPath(); ctx.ellipse(cx + fx, baseY + fy, 7, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Kangkung / bayam: big leafy heads.
    leaf(ctx, cx, baseY - 52, 30, -0.3, def.leaf);
    leaf(ctx, cx, baseY - 52, 30, 0.3, def.dark);
    ctx.fillStyle = def.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 58, 5, 0, Math.PI * 2); ctx.fill();
  }
}

/** Gulma: 7 curved blades in 3 green layers, serrated leaves, a seed head
 * and a tiny white flower, on a dark soil patch. Red GULMA! label. */
export function drawWeed(ctx, r) {
  const x = r.x + 34;
  const y = r.pestY + 8;
  ctx.fillStyle = 'rgba(60, 40, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 14, y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const layers = ['#1b5e20', '#2e7d32', '#66bb6a'];
  for (let i = 0; i < 7; i += 1) {
    const bx = x + i * 5;
    const h = 18 + ((i * 7) % 16);
    const lean = (i - 3) * 3;
    ctx.strokeStyle = layers[i % 3];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.quadraticCurveTo(bx + lean, y - h * 0.6, bx + lean * 1.4, y - h);
    ctx.stroke();
  }
  // Seed head on the tallest blade.
  ctx.fillStyle = '#8d6e63';
  for (let s = 0; s < 3; s += 1) {
    ctx.beginPath(); ctx.arc(x + 18 + s * 4, y - 34 - s * 2, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Tiny white flower with yellow centre.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 30, y - 22, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f9d648';
  ctx.beginPath(); ctx.arc(x + 30, y - 22, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('GULMA!', x - 6, y + 20);
}

/** Ulat: 4-segment body, legs, head with eyes + antennae, crawling on the
 * mound (right side of the bed), never floating in the sky. */
export function drawUlat(ctx, r) {
  const x = r.x + r.w - 78;
  const y = r.pestY + 6;
  const greens = ['#7cb342', '#558b2f', '#7cb342', '#558b2f'];
  for (let s = 0; s < 4; s += 1) {
    ctx.fillStyle = greens[s];
    ctx.beginPath();
    ctx.arc(x + s * 11, y - Math.sin(s * 1.2) * 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 60, 20, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + s * 11 - 4, y - 7);
    ctx.lineTo(x + s * 11 + 4, y - 7);
    ctx.stroke();
  }
  // Legs.
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 1.5;
  for (let s = 0; s < 4; s += 1) {
    ctx.beginPath();
    ctx.moveTo(x + s * 11, y + 6);
    ctx.lineTo(x + s * 11 + 2, y + 11);
    ctx.stroke();
  }
  // Head + eyes + antennae.
  const hx = x + 44;
  ctx.fillStyle = '#558b2f';
  ctx.beginPath(); ctx.arc(hx, y - 2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(hx + 3, y - 5, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(hx + 4, y - 5, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(hx - 1, y - 8); ctx.quadraticCurveTo(hx - 3, y - 14, hx - 6, y - 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 3, y - 8); ctx.quadraticCurveTo(hx + 4, y - 14, hx + 7, y - 15); ctx.stroke();
  ctx.fillStyle = '#33691e';
  ctx.beginPath(); ctx.arc(hx - 6, y - 15, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 7, y - 15, 1.5, 0, Math.PI * 2); ctx.fill();
  // Highlight arc on top.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 8);
  ctx.quadraticCurveTo(x + 20, y - 14, x + 42, y - 8);
  ctx.stroke();
}
