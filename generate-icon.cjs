const fs = require('fs');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let j = 0; j < 8; j++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : (c >>> 1);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function makePNG(w, h, drawFn) {
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const pixels = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    const off = y * (1 + w * 4);
    pixels[off] = 0; // filter none
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = drawFn(x, y, w, h);
      pixels[off + 1 + x * 4] = r;
      pixels[off + 1 + x * 4 + 1] = g;
      pixels[off + 1 + x * 4 + 2] = b;
      pixels[off + 1 + x * 4 + 3] = a;
    }
  }
  const compressed = zlib.deflateSync(pixels);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

// Simple bitmap font for "JF" and "Today Tasks"
// We'll use a gradient purple background with rounded corners and text

function dist(x, y, cx, cy) {
  return Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
}

function inRoundedRect(x, y, w, h, r) {
  if (x >= r && x <= w - r) return true;
  if (y >= r && y <= h - r) return true;
  if (dist(x, y, r, r) <= r) return true;
  if (dist(x, y, w - r, r) <= r) return true;
  if (dist(x, y, r, h - r) <= r) return true;
  if (dist(x, y, w - r, h - r) <= r) return true;
  return false;
}

// Pixel font data for characters (5x7 grid)
const font = {
  'J': [
    '  ###',
    '   # ',
    '   # ',
    '   # ',
    '#  # ',
    '#  # ',
    ' ## ',
  ],
  'F': [
    '#####',
    '#    ',
    '#    ',
    '#### ',
    '#    ',
    '#    ',
    '#    ',
  ],
  'T': [
    '#####',
    '  #  ',
    '  #  ',
    '  #  ',
    '  #  ',
    '  #  ',
    '  #  ',
  ],
  'o': [
    '     ',
    '     ',
    ' ### ',
    '#   #',
    '#   #',
    '#   #',
    ' ### ',
  ],
  'd': [
    '    #',
    '    #',
    ' ####',
    '#   #',
    '#   #',
    '#   #',
    ' ####',
  ],
  'a': [
    '     ',
    '     ',
    ' ### ',
    '    #',
    ' ####',
    '#   #',
    ' ####',
  ],
  'y': [
    '     ',
    '     ',
    '#   #',
    '#   #',
    ' ####',
    '    #',
    ' ### ',
  ],
  's': [
    '     ',
    '     ',
    ' ####',
    '#    ',
    ' ### ',
    '    #',
    '#### ',
  ],
  'k': [
    '#    ',
    '#    ',
    '#  # ',
    '##  ',
    '##  ',
    '#  # ',
    '#   #',
  ],
  ' ': [
    '     ',
    '     ',
    '     ',
    '     ',
    '     ',
    '     ',
    '     ',
  ],
};

function drawText(text, cx, cy, scale, px, py) {
  const charW = 6 * scale;
  const charH = 7 * scale;
  const totalW = text.length * charW;
  const startX = cx - totalW / 2;
  const startY = cy - charH / 2;
  
  for (let i = 0; i < text.length; i++) {
    const ch = font[text[i]];
    if (!ch) continue;
    const ox = startX + i * charW;
    const oy = startY;
    if (px >= ox && px < ox + 5 * scale && py >= oy && py < oy + 7 * scale) {
      const gx = Math.floor((px - ox) / scale);
      const gy = Math.floor((py - oy) / scale);
      if (gx < ch[gy].length && ch[gy][gx] === '#') return true;
    }
  }
  return false;
}

function draw(x, y, w, h) {
  const r = Math.floor(w * 0.2);
  if (!inRoundedRect(x, y, w, h, r)) return [0, 0, 0, 0];
  
  // Purple gradient background
  const t = y / h;
  const bgR = Math.floor(124 - t * 30);
  const bgG = Math.floor(58 - t * 20);
  const bgB = Math.floor(237 - t * 30);
  
  // "JF" large text
  const jfScale = Math.floor(w / 18);
  if (drawText('JF', w / 2, h * 0.38, jfScale, x, y)) {
    return [255, 255, 255, 255];
  }
  
  // "Today Tasks" smaller text
  const ttScale = Math.max(1, Math.floor(w / 50));
  if (drawText('Today Tasks', w / 2, h * 0.72, ttScale, x, y)) {
    return [255, 255, 255, 220];
  }
  
  return [bgR, bgG, bgB, 255];
}

fs.writeFileSync('public/icon-192.png', makePNG(192, 192, draw));
fs.writeFileSync('public/icon-512.png', makePNG(512, 512, draw));
console.log('Icons created with JF Today Tasks');
