// Generates valid gradient rounded-square PNG icons for PWA (zero external dependencies)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function makeIcon(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.23;

  // Simple bitmap glyphs for "27" centered
  const glyphs = {
    '2': [
      '11111',
      '00001',
      '00001',
      '11111',
      '10000',
      '10000',
      '11111',
    ],
    '7': [
      '11111',
      '00001',
      '00010',
      '00100',
      '01000',
      '01000',
      '01000',
    ],
  };

  function inRoundedRect(x, y, rx, ry, w, h, r) {
    const nx = Math.max(rx + r - x, 0, x - (rx + w - r));
    const ny = Math.max(ry + r - y, 0, y - (ry + h - r));
    return nx * nx + ny * ny <= r * r;
  }

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      if (!inRoundedRect(x, y, 0, 0, size, size, radius)) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
        continue;
      }

      const t = (x + y) / (2 * size);
      // Indigo #4f46e5 -> Violet #7c3aed -> Cyan #06b6d4
      let r, g, b;
      if (t < 0.5) {
        const k = t * 2;
        r = 79 + (124 - 79) * k;
        g = 70 + (58 - 70) * k;
        b = 229 + (237 - 229) * k;
      } else {
        const k = (t - 0.5) * 2;
        r = 124 + (6 - 124) * k;
        g = 58 + (182 - 58) * k;
        b = 237 + (212 - 237) * k;
      }

      // Inner frosted glass card highlight
      const pad = size * 0.08;
      if (inRoundedRect(x, y, pad, pad, size - 2 * pad, size - 2 * pad, size * 0.18)) {
        const gloss = Math.max(0, 1 - y / (size * 0.7)) * 0.24 + 0.08;
        r = r * (1 - gloss) + 255 * gloss;
        g = g * (1 - gloss) + 255 * gloss;
        b = b * (1 - gloss) + 255 * gloss;
      }

      // Emerald corner dot
      const dx = x - size * 0.76;
      const dy = y - size * 0.24;
      if (dx * dx + dy * dy <= (size * 0.055) ** 2) {
        r = 52;
        g = 211;
        b = 153;
      }

      // "27" pixel typography scaled cleanly
      const scale = Math.max(1, Math.floor(size * 0.055));
      const glyphW = 5 * scale;
      const gap = Math.floor(scale * 1.4);
      const totalW = glyphW * 2 + gap;
      const totalH = 7 * scale;
      const startX = Math.floor(cx - totalW / 2);
      const startY = Math.floor(cy - totalH / 2);

      const lx = x - startX;
      const ly = y - startY;
      if (lx >= 0 && lx < totalW && ly >= 0 && ly < totalH) {
        const row = Math.floor(ly / scale);
        if (lx < glyphW) {
          const col = Math.floor(lx / scale);
          if (glyphs['2'][row]?.[col] === '1') {
            r = 255; g = 255; b = 255;
          }
        } else if (lx >= glyphW + gap) {
          const col = Math.floor((lx - glyphW - gap) / scale);
          if (glyphs['7'][row]?.[col] === '1') {
            r = 255; g = 255; b = 255;
          }
        }
      }

      raw[idx] = Math.round(r);
      raw[idx + 1] = Math.round(g);
      raw[idx + 2] = Math.round(b);
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = path.join(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pwa-192x192.png'), makeIcon(192));
fs.writeFileSync(path.join(outDir, 'pwa-512x512.png'), makeIcon(512));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), makeIcon(180));
console.log('Generated PWA icons in', outDir);
