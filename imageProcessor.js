export const LUXURY_PALETTE = [
  { name: 'Obsidian', hex: '#141413', temp: 'Neutral' },
  { name: 'Charcoal', hex: '#3B3B39', temp: 'Cool' },
  { name: 'Slate', hex: '#646D75', temp: 'Cool' },
  { name: 'Alabaster', hex: '#F4F1EA', temp: 'Neutral' },
  { name: 'Ecru', hex: '#E3DAC9', temp: 'Warm' },
  { name: 'Camel', hex: '#B99268', temp: 'Warm' },
  { name: 'Espresso', hex: '#3A281E', temp: 'Warm' },
  { name: 'Terracotta', hex: '#A4533B', temp: 'Warm' },
  { name: 'Bordeaux', hex: '#5C232A', temp: 'Warm' },
  { name: 'Olive', hex: '#535843', temp: 'Warm' },
  { name: 'Navy', hex: '#1E2A3A', temp: 'Cool' },
  { name: 'Champagne', hex: '#CBB89D', temp: 'Warm' },
];

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hexToHue(hex) {
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s < 14) return -100 + l;
  return h;
}

export function mapToLuxuryColor(r, g, b) {
  let minDist = Infinity;
  let closest = LUXURY_PALETTE[0];
  for (const swatch of LUXURY_PALETTE) {
    const target = hexToRgb(swatch.hex);
    const rMean = (r + target.r) / 2;
    const dR = r - target.r, dG = g - target.g, dB = b - target.b;
    const dist = Math.sqrt(
      (2 + rMean / 256) * dR * dR + 4 * dG * dG + (2 + (255 - rMean) / 256) * dB * dB
    );
    if (dist < minDist) { minDist = dist; closest = swatch; }
  }
  return closest;
}

export function processGarmentImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_W = 840, MAX_H = 1120;
        let { width, height } = img;
        if (width > MAX_W || height > MAX_H) {
          const ratio = Math.min(MAX_W / width, MAX_H / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

        const sampleCanvas = document.createElement('canvas');
        const sSize = 64;
        sampleCanvas.width = sSize; sampleCanvas.height = sSize;
        const sCtx = sampleCanvas.getContext('2d');
        sCtx.drawImage(
          canvas,
          Math.floor(width * 0.175), Math.floor(height * 0.175),
          Math.floor(width * 0.65), Math.floor(height * 0.65),
          0, 0, sSize, sSize
        );
        const pixels = sCtx.getImageData(0, 0, sSize, sSize).data;
        const buckets = new Map();
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] < 128) continue;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const key = `${Math.round(r / 24) * 24},${Math.round(g / 24) * 24},${Math.round(b / 24) * 24}`;
          const cur = buckets.get(key) || { count: 0, rSum: 0, gSum: 0, bSum: 0 };
          cur.count += 1; cur.rSum += r; cur.gSum += g; cur.bSum += b;
          buckets.set(key, cur);
        }
        const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
        const p = sorted[0] || { count: 1, rSum: 20, gSum: 20, bSum: 19 };
        const pR = p.rSum / p.count, pG = p.gSum / p.count, pB = p.bSum / p.count;
        const pFam = mapToLuxuryColor(pR, pG, pB);

        let s = sorted[1] || p;
        for (let i = 1; i < sorted.length; i++) {
          const c = sorted[i];
          if (Math.hypot(pR - c.rSum / c.count, pG - c.gSum / c.count, pB - c.bSum / c.count) > 42) {
            s = c; break;
          }
        }
        const sR = s.rSum / s.count, sG = s.gSum / s.count, sB = s.bSum / s.count;
        const sFam = mapToLuxuryColor(sR, sG, sB);

        resolve({
          imageUrl: dataUrl,
          primaryColor: { hex: rgbToHex(pR, pG, pB), family: pFam.name, temp: pFam.temp },
          secondaryColor: { hex: rgbToHex(sR, sG, sB), family: sFam.name, temp: sFam.temp },
        });
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
