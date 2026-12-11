// Milko strip designs, drawn on a canvas.
// Coordinates are in a 600 x 1800 "design space" (2x6 in at 300 dpi) and scaled to any output size,
// so strips stay sharp. Mirrors booth-scripts/milko_strips.py (the print booth version).

export const W = 600, H = 1800;
const RED = '#b53f33', CREAM = '#faf7eb', INK = '#221e1c', KEYLINE = '#bdbab2';
const MONO = '"Courier Prime", "Courier New", monospace';

const assets = {};
export async function loadAssets() {
  const names = ['mascot', 'wordmark-red', 'wordmark-cream', 'script-red', 'script-cream'];
  await Promise.all([
    ...names.map(n => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => { assets[n] = img; res(); };
      img.onerror = rej;
      img.src = `assets/${n}.png?v=202612110952`;
    })),
    document.fonts.load(`700 20px "Courier Prime"`),
    document.fonts.load(`400 20px "Courier Prime"`),
  ]);
}

// ---------- helpers ----------
function spaced(ctx, text, x, y, spacing = 0, align = 'left') {
  const widths = [...text].map(c => ctx.measureText(c).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing;
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  [...text].forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i]; });
  return total;
}
function vertical(ctx, text, centerX, topY, spacing) {  // reads top to bottom
  ctx.save();
  ctx.translate(centerX, topY);
  ctx.rotate(Math.PI / 2);
  ctx.textBaseline = 'middle';
  const len = spaced(ctx, text, 0, 0, spacing);
  ctx.restore();
  return len;
}
function img(ctx, name, x, y, { h, w } = {}) {
  const im = assets[name];
  if (h && !w) w = im.width * h / im.height;
  if (w && !h) h = im.height * w / im.width;
  ctx.drawImage(im, x, y, w, h);
  return { w, h };
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function photo(ctx, source, x, y, w, h, r) {
  ctx.save();
  rrect(ctx, x, y, w, h, r); ctx.clip();
  if (source) {  // cover-fit
    const sw = source.width, sh = source.height, s = Math.max(w / sw, h / sh);
    ctx.drawImage(source, x + (w - sw * s) / 2, y + (h - sh * s) / 2, sw * s, sh * s);
  } else {       // placeholder for previews
    ctx.fillStyle = '#5a5a5a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .42, w * .13, h * .19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 1.02, w * .3, h * .38, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function dashed(ctx, y, width = 3) {
  ctx.fillStyle = RED;
  for (let x = 35; x < 563; x += 12) ctx.fillRect(x, y - width / 2, Math.min(6, 562 - x), width);
}
function font(weight, size) { return `${weight} ${size}px ${MONO}`; }

// ---------- designs ----------
export const DESIGNS = [
  {
    key: 'red_film_strip',
    title: 'Red film strip',
    windows: [0, 1, 2].map(i => [89, 59 + i * 398, 422, 349]),
    draw(ctx, photos, { date, number }) {
      ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = CREAM;
      for (let y = 32; y < H - 20; y += 74) { rrect(ctx, 22, y, 21, 24, 4); ctx.fill(); }
      for (let i = 0; i < 3; i++) { rrect(ctx, 77, 47 + i * 398, 446, 373, 18); ctx.fill(); }
      this.windows.forEach(([x, y, w, h], i) => photo(ctx, photos[i], x, y, w, h, 10));

      ctx.fillStyle = CREAM;
      ctx.beginPath(); ctx.moveTo(558, 34); ctx.lineTo(574, 34); ctx.lineTo(566, 46); ctx.fill();
      ctx.beginPath(); ctx.moveTo(558, H - 34); ctx.lineTo(574, H - 34); ctx.lineTo(566, H - 46); ctx.fill();
      ctx.font = font(700, 19); vertical(ctx, `MILKO DAIRY · NO. ${number}`, 566, 390, 5);
      ctx.font = font(700, 17); vertical(ctx, date.film, 566, 1170, 6);

      // badge
      ctx.beginPath(); ctx.arc(192, 1313, 59, 0, Math.PI * 2); ctx.fill();
      const m = assets.mascot, mh = 84, mw = m.width * mh / m.height;
      img(ctx, 'mascot', 192 - mw / 2, 1313 - mh / 2, { h: mh });
      img(ctx, 'wordmark-cream', 269, 1282, { h: 50 });
      ctx.textBaseline = 'top'; ctx.font = font(700, 15);
      spaced(ctx, 'GRADE A SOFT SERVE', 271, 1344, 1.5);

      // sign-off
      const sw = 360, s = assets['script-cream'], sh = s.height * sw / s.width;
      img(ctx, 'script-cream', W / 2 - sw / 2 + 10, 1490, { w: sw });
      ctx.font = font(700, 16);
      spaced(ctx, 'THANKS FOR STOPPING BY', W / 2 + 10, 1490 + sh + 40, 2.5, 'center');
    },
  },
  {
    key: 'classic_booth',
    title: 'Classic booth',
    windows: [0, 1, 2].map(i => [35, 35 + i * 410, 528, 391]),
    draw(ctx, photos, { date, number }) {
      ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
      this.windows.forEach(([x, y, w, h], i) => {
        photo(ctx, photos[i], x, y, w, h, 0);
        ctx.strokeStyle = KEYLINE; ctx.lineWidth = 1; ctx.strokeRect(x - .5, y - .5, w + 1, h + 1);
      });
      dashed(ctx, 1279);

      img(ctx, 'mascot', 32, 1302, { h: 150 });
      ctx.textBaseline = 'top';
      ctx.fillStyle = RED; ctx.font = font(700, 14);
      spaced(ctx, 'DELIVERY SLIP', 167, 1312, 3);
      img(ctx, 'wordmark-red', 167, 1337, { h: 46 });
      ctx.fillRect(167, 1394.5, 395, 1);
      ctx.fillStyle = INK; ctx.font = font(400, 17);
      spaced(ctx, `No. ${number}`, 167, 1405);
      spaced(ctx, date.classic, 562, 1405, 0, 'right');
      ctx.font = font(400, 15);
      spaced(ctx, '1 soft serve · 3 photos, delivered', 167, 1435);

      dashed(ctx, 1520, 2);
      const sw = 330, s = assets['script-red'], sh = s.height * sw / s.width;
      img(ctx, 'script-red', W / 2 - sw / 2, 1565, { w: sw });
      ctx.fillStyle = RED; ctx.font = font(700, 15);
      spaced(ctx, 'THANKS FOR STOPPING BY', W / 2, 1565 + sh + 34, 2.5, 'center');
    },
  },
];

export function stripInfo(now = new Date()) {
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const yyyy = now.getFullYear();
  return {
    date: { film: `${mm} · ${dd} · ${yyyy}`, classic: `${mm}.${dd}.${yyyy}` },
    number: String(Math.floor(Math.random() * 9000) + 1000),
  };
}

// Render a strip. scale 1 = 600x1800, 2 = 1200x3600 (default, sharp on phones and for sharing).
export function renderStrip(design, photos = [], info = stripInfo(), scale = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = W * scale; canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = 'high';
  design.draw(ctx, photos, info);
  return canvas;
}
