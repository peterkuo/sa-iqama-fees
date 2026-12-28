// Custom geometric icon for Saudi Iqama & Dependent Fee (residence card + ledger lines).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.min(Math.max(x, rx + rad), rx + rw - rad);
  const cy = Math.min(Math.max(y, ry + rad), ry + rh - rad);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x185c47;
  const cream = 0xf5f3ed;
  const gold = 0xd6b672;
  const pad = n * 0.16;
  const cardX = pad;
  const cardY = n * 0.24;
  const cardW = n - pad * 2;
  const cardH = n * 0.52;
  const cardRad = n * 0.065;
  const innerPad = n * 0.045;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let color = bg;
      const inOuter = inRoundedRect(px, py, cardX, cardY, cardW, cardH, cardRad);
      const inInner = inRoundedRect(
        px,
        py,
        cardX + innerPad,
        cardY + innerPad,
        cardW - innerPad * 2,
        cardH - innerPad * 2,
        Math.max(2, cardRad - innerPad * 0.5)
      );
      if (inOuter && !inInner) {
        color = cream;
      } else if (inInner) {
        // Photo badge square on left + 3 ledger bars on right
        const badgeX = cardX + innerPad + n * 0.055;
        const badgeY = cardY + innerPad + n * 0.07;
        const badgeS = n * 0.15;
        if (inRoundedRect(px, py, badgeX, badgeY, badgeS, badgeS, n * 0.025)) {
          color = gold;
        } else {
          const lineX = badgeX + badgeS + n * 0.06;
          const lineEnd = cardX + cardW - innerPad - n * 0.055;
          const barH = n * 0.036;
          const b1Y = cardY + innerPad + n * 0.075;
          const b2Y = b1Y + n * 0.085;
          const b3Y = b2Y + n * 0.085;
          const inB1 = px >= lineX && px <= lineEnd && py >= b1Y && py <= b1Y + barH;
          const inB2 = px >= lineX && px <= lineEnd - n * 0.06 && py >= b2Y && py <= b2Y + barH;
          const inB3 = px >= badgeX && px <= lineEnd && py >= b3Y + n * 0.04 && py <= b3Y + n * 0.04 + barH;
          if (inB1 || inB2 || inB3) color = cream;
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
