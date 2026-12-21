// Tajima .dst embroidery machine file encoder and round-trip decoder/validator.
// Maps a 400x600 hoop onto a 100x150 mm (4"x6") liturgical hoop at 0.1 mm resolution.

const SCALE = 2.5; // 1 hoop unit = 0.25 mm = 2.5 DST units (0.1 mm)
const MAX_STEP = 121; // Max single-record displacement in Tajima balanced ternary

function balancedTernary(v) {
  // Decompose integer v in [-121, 121] into 5 balanced ternary digits [d1, d3, d9, d27, d81] in {-1, 0, 1}.
  const digits = [0, 0, 0, 0, 0];
  let n = v;
  for (let i = 0; i < 5; i++) {
    let r = ((n % 3) + 3) % 3;
    if (r === 2) { r = -1; n = (n + 1) / 3; }
    else { n = (n - r) / 3; }
    digits[i] = r;
  }
  return digits;
}

function encodeRecord(dx, dy, flags = 0x03) {
  const [x1, x3, x9, x27, x81] = balancedTernary(dx);
  const [y1, y3, y9, y27, y81] = balancedTernary(dy);
  let b0 = 0, b1 = 0, b2 = flags;
  if (x1 > 0) b0 |= 0x01; else if (x1 < 0) b0 |= 0x02;
  if (x9 > 0) b0 |= 0x04; else if (x9 < 0) b0 |= 0x08;
  if (y9 < 0) b0 |= 0x10; else if (y9 > 0) b0 |= 0x20;
  if (y1 < 0) b0 |= 0x40; else if (y1 > 0) b0 |= 0x80;

  if (x3 > 0) b1 |= 0x01; else if (x3 < 0) b1 |= 0x02;
  if (x27 > 0) b1 |= 0x04; else if (x27 < 0) b1 |= 0x08;
  if (y27 < 0) b1 |= 0x10; else if (y27 > 0) b1 |= 0x20;
  if (y3 < 0) b1 |= 0x40; else if (y3 > 0) b1 |= 0x80;

  if (x81 > 0) b2 |= 0x04; else if (x81 < 0) b2 |= 0x08;
  if (y81 < 0) b2 |= 0x10; else if (y81 > 0) b2 |= 0x20;
  return [b0, b1, b2];
}

// Accepts either a packed `{ moves: Float32Array }` tape or an array of stitch move objects.
export function encodeDST(tape, label = 'GREAT_SCHEMA') {
  const records = [];
  let cx = 0, cy = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  let curStyle = -1, colorChanges = 0, stitchCount = 0;

  const pushMove = (tx, ty, jump) => {
    let dx = tx - cx, dy = ty - cy;
    if (!dx && !dy && jump) return;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / MAX_STEP));
    for (let s = 1; s <= steps; s++) {
      const nx = s === steps ? tx : cx + Math.round((tx - cx) / (steps - s + 1));
      const ny = s === steps ? ty : cy + Math.round((ty - cy) / (steps - s + 1));
      const sx = nx - cx, sy = ny - cy;
      // Intermediate splits of a long move are jumps; final step uses requested mode.
      const isJump = jump || s < steps;
      const rec = encodeRecord(sx, sy, isJump ? 0x83 : 0x03);
      records.push(rec[0], rec[1], rec[2]);
      cx = nx; cy = ny;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      stitchCount++;
    }
  };

  const pushColor = (style) => {
    if (curStyle >= 0 && style !== curStyle) {
      records.push(0x00, 0x00, 0xC3);
      colorChanges++;
      stitchCount++;
    }
    curStyle = style;
  };

  const toDst = (x, y) => [Math.round((x - 200) * SCALE), Math.round((y - 300) * SCALE)];

  if (tape && tape.moves instanceof Float32Array) {
    const m = tape.moves;
    for (let i = 0; i < m.length; i += 7) {
      const fx = m[i], fy = m[i + 1], tx = m[i + 2], ty = m[i + 3];
      const w = m[i + 4], st = m[i + 6] | 0;
      const [dfx, dfy] = toDst(fx, fy);
      const [dtx, dty] = toDst(tx, ty);
      if (w > 0) {
        pushColor(st);
        if (dfx !== cx || dfy !== cy) pushMove(dfx, dfy, true);
        pushMove(dtx, dty, false);
      } else {
        pushMove(dtx, dty, true);
      }
    }
  } else if (Array.isArray(tape)) {
    for (const s of tape) {
      const [dfx, dfy] = toDst(s.from[0], s.from[1]);
      const [dtx, dty] = toDst(s.to[0], s.to[1]);
      if (s.width > 0) {
        pushColor(s.style | 0);
        if (dfx !== cx || dfy !== cy) pushMove(dfx, dfy, true);
        pushMove(dtx, dty, false);
      } else {
        pushMove(dtx, dty, true);
      }
    }
  }

  // Tajima end-of-file record.
  records.push(0x00, 0x00, 0xF3);

  // Build 512-byte ASCII header.
  const pad = (n, w) => String(Math.min(Math.pow(10, w) - 1, Math.max(0, Math.round(n)))).padStart(w, '0');
  const signed = (n) => (n >= 0 ? '+' : '-') + pad(Math.abs(n), 5);
  const cleanLabel = String(label).replace(/[^\x20-\x7E]/g, '_').slice(0, 16).padEnd(16, ' ');
  const headerStr = [
    `LA:${cleanLabel}`,
    `ST:${pad(stitchCount, 7)}`,
    `CO:${pad(colorChanges, 3)}`,
    `+X:${pad(maxX, 5)}`,
    `-X:${pad(Math.abs(minX), 5)}`,
    `+Y:${pad(maxY, 5)}`,
    `-Y:${pad(Math.abs(minY), 5)}`,
    `AX:${signed(cx)}`,
    `AY:${signed(cy)}`,
    'MX:+00000',
    'MY:+00000',
    'PD:******',
  ].join('\r') + '\r\x1A';

  const bytes = new Uint8Array(512 + records.length);
  bytes.fill(0x20, 0, 512);
  for (let i = 0; i < headerStr.length; i++) bytes[i] = headerStr.charCodeAt(i);
  bytes.set(records, 512);
  return bytes;
}

// Re-read and validate a Tajima .dst byte buffer.
export function decodeDST(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 515) {
    throw new Error('Invalid DST buffer length');
  }
  const headerText = String.fromCharCode(...bytes.subarray(0, 512));
  const field = (k) => {
    const m = headerText.match(new RegExp(`${k.replace('+', '\\+')}:([^\\r\\x1A]+)`));
    return m ? m[1] : null;
  };
  const header = {
    label: field('LA')?.trim() ?? '',
    stitches: Number(field('ST')),
    colors: Number(field('CO')),
    posX: Number(field('+X')),
    negX: Number(field('-X')),
    posY: Number(field('+Y')),
    negY: Number(field('-Y')),
    ax: Number(field('AX')),
    ay: Number(field('AY')),
  };

  let x = 0, y = 0;
  let minX = 0, maxX = 0, minY = 0, maxY = 0;
  let stitches = 0, jumps = 0, colors = 0, eof = false;
  const moves = [];

  for (let i = 512; i + 2 < bytes.length; i += 3) {
    const b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
    if (b0 === 0 && b1 === 0 && b2 === 0xF3) { eof = true; break; }
    let dx = 0, dy = 0;
    if (b0 & 0x01) dx += 1;
    if (b0 & 0x02) dx -= 1;
    if (b0 & 0x04) dx += 9;
    if (b0 & 0x08) dx -= 9;
    if (b0 & 0x10) dy -= 9;
    if (b0 & 0x20) dy += 9;
    if (b0 & 0x40) dy -= 1;
    if (b0 & 0x80) dy += 1;

    if (b1 & 0x01) dx += 3;
    if (b1 & 0x02) dx -= 3;
    if (b1 & 0x04) dx += 27;
    if (b1 & 0x08) dx -= 27;
    if (b1 & 0x10) dy -= 27;
    if (b1 & 0x20) dy += 27;
    if (b1 & 0x40) dy -= 3;
    if (b1 & 0x80) dy += 3;

    if (b2 & 0x04) dx += 81;
    if (b2 & 0x08) dx -= 81;
    if (b2 & 0x10) dy -= 81;
    if (b2 & 0x20) dy += 81;

    const isColor = (b2 & 0xC3) === 0xC3 && dx === 0 && dy === 0;
    const isJump = !isColor && (b2 & 0x80) !== 0;

    x += dx; y += dy;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;

    if (isColor) { colors++; moves.push({ kind: 'color', x, y }); }
    else if (isJump) { jumps++; moves.push({ kind: 'jump', x, y, dx, dy }); }
    else { stitches++; moves.push({ kind: 'stitch', x, y, dx, dy }); }
  }

  return {
    header, eof,
    records: stitches + jumps + colors,
    stitches, jumps, colors,
    endX: x, endY: y,
    bounds: { minX, maxX, minY, maxY },
    moves,
  };
}
