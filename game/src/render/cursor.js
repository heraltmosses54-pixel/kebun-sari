// Tool cursor: the selected tool follows the mouse over the garden —
// watering can, celurit, sabit, hand, or the seed in hand. Drawn in the
// canvas so a screenshot shows the can in hand even without a mouse.
export function drawCursor(ctx, game) {
  const { state, cursor } = game;
  if (!cursor || state.screen !== 'play') return;
  const { x, y } = cursor;
  ctx.save();
  ctx.translate(x, y);
  if (state.holding) {
    // Seed in hand: a small sprout + the seed's name.
    ctx.fillStyle = '#4c9a4c';
    ctx.beginPath(); ctx.arc(0, -6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fdf3d8';
    ctx.strokeStyle = '#4a2f1d';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-34, 8, 68, 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a2f1d';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.holding, 0, 22);
    ctx.restore();
    return;
  }
  if (state.tool === 'siram') drawWateringCan(ctx);
  else if (state.tool === 'panen') drawCelurit(ctx);
  else if (state.tool === 'sabit') drawSabit(ctx);
  else if (state.tool === 'tangan') drawHand(ctx);
  else if (state.tool === 'kompos') drawKompos(ctx);
  ctx.restore();
}

function drawWateringCan(ctx) {
  // Flat-vector watering can, tilted, pouring a blue drip.
  ctx.fillStyle = '#7fb3d5';
  ctx.strokeStyle = '#3d6e8f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-16, -8, 30, 20, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(30, -14); ctx.lineTo(34, -10); ctx.lineTo(16, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -4); ctx.quadraticCurveTo(-26, -10, -20, -18); ctx.stroke();
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath(); ctx.arc(34, -6, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(37, 2, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(33, 10, 2.5, 0, Math.PI * 2); ctx.fill();
}

function drawCelurit(ctx) {
  // Wide crescent blade (celurit) — harvest tool.
  ctx.fillStyle = '#e8e8e8';
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 16, Math.PI * 0.15, Math.PI * 0.95);
  ctx.arc(-4, -2, 11, Math.PI * 0.9, Math.PI * 0.2, true);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(-20, 20); ctx.stroke();
}

function drawSabit(ctx) {
  // Scythe (sabit) — weed-cutting tool.
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -6); ctx.stroke();
  ctx.fillStyle = '#e8e8e8';
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(18, -12, 26, 2);
  ctx.quadraticCurveTo(14, -2, 0, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
}

function drawHand(ctx) {
  // Open hand, cream fill with BLACK outline — the ulat remover.
  ctx.fillStyle = '#fdf3d8';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-10, -4, 20, 18, 7); ctx.fill(); ctx.stroke();
  for (let f = 0; f < 4; f += 1) {
    ctx.beginPath(); ctx.roundRect(-10 + f * 5, -16, 4, 14, 2); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.roundRect(-16, 0, 5, 12, 2); ctx.fill(); ctx.stroke();
}

function drawKompos(ctx) {
  // Compost: a small brown mound with a sprout.
  ctx.fillStyle = '#6e4525';
  ctx.beginPath(); ctx.arc(0, 6, 12, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#4c9a4c';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -10); ctx.stroke();
  ctx.fillStyle = '#4c9a4c';
  ctx.beginPath(); ctx.ellipse(-5, -10, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, -10, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
}
