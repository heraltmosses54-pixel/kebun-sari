// Geometry: one screen, no scrolling. PC beds are 2 rows x 3 cols on a
// 920x640 canvas; phone beds are 3 rows x 2 cols on a 640x720 canvas.
// The mound is LOW: crest at +128, base at +158 in a 196px bed; the plant
// roots at +132, weed/ulat sit at +140 on the dirt face.
export function isPhoneLayout() {
  return window.innerWidth <= 900;
}

export function canvasDims() {
  return isPhoneLayout() ? { width: 640, height: 720 } : { width: 920, height: 640 };
}

export function bedGeom() {
  if (isPhoneLayout()) {
    return { cols: 2, rows: 3, x0: 24, y0: 56, dx: 296, dy: 184, w: 272, h: 176, crest: 112, base: 142, plantY: 116, pestY: 124 };
  }
  return { cols: 3, rows: 2, x0: 24, y0: 66, dx: 296, dy: 236, w: 272, h: 196, crest: 128, base: 158, plantY: 132, pestY: 140 };
}

/** Bed rect for index 0..5. */
export function bedRect(index) {
  const g = bedGeom();
  const col = index % g.cols;
  const row = Math.floor(index / g.cols);
  return { x: g.x0 + col * g.dx, y: g.y0 + row * g.dy, w: g.w, h: g.h, crest: g.y0 + row * g.dy + g.crest, base: g.y0 + row * g.dy + g.base, plantY: g.y0 + row * g.dy + g.plantY, pestY: g.y0 + row * g.dy + g.pestY };
}

/** Which bed (if any) a canvas point falls on. */
export function bedAt(px, py) {
  for (let i = 0; i < 6; i += 1) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}
