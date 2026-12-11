// Black & white film look: panchromatic grey mix, soft S-curve with lifted blacks,
// clumpy mid-tone grain and a soft vignette. Port of photobooth-data/plugins/milko_film.

const LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const x = i / 255;
  let s = x + 0.45 * (x - 0.5) * (1 - Math.abs(2 * x - 1));
  s = Math.pow(Math.min(1, Math.max(0, s)), 0.95);
  LUT[i] = 0.06 + s * (0.95 - 0.06);
}

function grainField(w, h) {
  // noise at half resolution, smoothly upscaled -> clumps like film grain
  const gw = Math.ceil(w / 2), gh = Math.ceil(h / 2);
  const small = document.createElement('canvas');
  small.width = gw; small.height = gh;
  const sctx = small.getContext('2d');
  const id = sctx.createImageData(gw, gh);
  for (let i = 0; i < id.data.length; i += 4) {
    const n = (Math.random() + Math.random() + Math.random() - 1.5) * 2; // ~unit std
    const v = Math.max(0, Math.min(255, 128 + n * 42));
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255;
  }
  sctx.putImageData(id, 0, 0);
  const big = document.createElement('canvas');
  big.width = w; big.height = h;
  const bctx = big.getContext('2d', { willReadFrequently: true });
  bctx.imageSmoothingEnabled = true;
  bctx.drawImage(small, 0, 0, w, h);
  return bctx.getImageData(0, 0, w, h).data;
}

// source: video / image / canvas. Returns a new canvas w x h (cover-cropped), filtered.
export function filmPhoto(source, w, h, { mirror = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const sw = source.videoWidth || source.width, sh = source.videoHeight || source.height;
  const s = Math.max(w / sw, h / sh);
  ctx.save();
  if (mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(source, (w - sw * s) / 2, (h - sh * s) / 2, sw * s, sh * s);
  ctx.restore();

  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  const grain = grainField(w, h);
  const cx = w / 2, cy = h / 2, norm = Math.SQRT2;
  for (let y = 0, i = 0; y < h; y++) {
    const dy = (y - cy) / cy;
    for (let x = 0; x < w; x++, i += 4) {
      const lumIn = d[i] * 0.36 + d[i + 1] * 0.52 + d[i + 2] * 0.12;
      let l = LUT[lumIn | 0];
      const n = (grain[i] - 128) / 42 / 0.7;            // ~unit std after smoothing
      l += n * 0.035 * (0.35 + 4 * l * (1 - l));
      const dx = (x - cx) / cx, dist = Math.sqrt(dx * dx + dy * dy) / norm;
      const v = Math.max(0, Math.min(1, dist - 0.35));
      l *= 1 - 0.22 * Math.pow(v, 1.6) / 0.4805;         // 0.65^1.6
      const o = Math.max(0, Math.min(255, l * 255 + 0.5));
      d[i] = d[i + 1] = d[i + 2] = o;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
