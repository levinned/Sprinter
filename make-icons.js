// Draws the app icon (white stopwatch on red) and writes PNGs. Run: node make-icons.js
const fs = require("fs");
const zlib = require("zlib");

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b] = pixel(x + 0.5, y + 0.5, size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}

const RED = [216, 19, 31], WHITE = [255, 255, 255];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const cov = (d, px) => Math.max(0, Math.min(1, 0.5 - d / px)); // AA coverage from signed distance

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

// shape in a 0..1 box, kept inside the maskable safe zone (radius 0.4)
function white(u, v, px) {
  const cx = 0.5, cy = 0.55, R = 0.25, ring = 0.055;
  const d = Math.hypot(u - cx, v - cy);
  let c = cov(Math.abs(d - R) - ring / 2, px);                                  // ring
  c = Math.max(c, cov(segDist(u, v, cx, cy - R - 0.03, cx, cy - R - 0.07) - 0.03, px)); // stem
  c = Math.max(c, cov(segDist(u, v, cx - 0.06, cy - R - 0.085, cx + 0.06, cy - R - 0.085) - 0.03, px)); // crown
  c = Math.max(c, cov(segDist(u, v, cx, cy, cx + 0.11, cy - 0.11) - 0.028, px)); // hand
  c = Math.max(c, cov(d - 0.04, px));                                             // hub
  return c;
}

for (const size of [180, 192, 512]) {
  const buf = png(size, (x, y, s) => mix(RED, WHITE, white(x / s, y / s, 1 / s)));
  const name = size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`;
  fs.writeFileSync(__dirname + "/" + name, buf);
  console.log("wrote", name);
}
