// Draws one of the engine's line icons on a colored square and returns a PNG. No outside tools needed.
const zlib = require('zlib');
function segments(svg) {
  const S = []; let M = [1, 0, 0, 1, 0, 0]; const P = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const line = (a, b) => S.push([...P(...a), ...P(...b)]), poly = p => p.slice(1).forEach((q, i) => line(p[i], q));
  const oval = (x, y, a, b, t0 = 0, t1 = 2 * Math.PI, r = 0) => poly(Array.from({ length: 33 }, (_, i) => { const t = t0 + (t1 - t0) * i / 32, u = a * Math.cos(t), v = b * Math.sin(t); return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]; }));
  for (const [, tag, attrs] of svg.matchAll(/<(\w+)([^>]*)>/g)) {
    const g = (k, d = 0) => { const m = attrs.match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`)); return m ? m[1] : d; }, n = k => +g(k), R = g('transform', '').match(/rotate\(([\d.-]+) ([\d.-]+) ([\d.-]+)\)/); M = [1, 0, 0, 1, 0, 0];
    if (R) { const t = R[1] * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), [x, y] = [+R[2], +R[3]]; M = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; }
    if (tag === 'circle') oval(n('cx'), n('cy'), n('r'), n('r')); else if (tag === 'ellipse') oval(n('cx'), n('cy'), n('rx'), n('ry'));
    else if (tag === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = n('rx'), q = Math.PI / 2; poly([[x + r, y], [x + w - r, y]]); poly([[x + w, y + r], [x + w, y + h - r]]); poly([[x + w - r, y + h], [x + r, y + h]]); poly([[x, y + h - r], [x, y + r]]); if (r) { oval(x + w - r, y + r, r, r, -q, 0); oval(x + w - r, y + h - r, r, r, 0, q); oval(x + r, y + h - r, r, r, q, 2 * q); oval(x + r, y + r, r, r, 2 * q, 3 * q); } }
    else if (tag === 'path') {
      const T = g('d', '').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) || []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, lx = 0, ly = 0, last = ''; const num = () => +T[i++];
      while (i < T.length) {
        if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), bx = r ? x : 0, by = r ? y : 0;
        if (C === 'Z') { line([x, y], [sx, sy]); x = sx; y = sy; }
        else if (C === 'M') { x = bx + num(); y = by + num(); sx = x; sy = y; c = r ? 'l' : 'L'; }
        else if (C === 'L' || C === 'H' || C === 'V') { const a = C === 'V' ? x : bx + num(), b = C === 'H' ? y : by + num(); line([x, y], [a, b]); x = a; y = b; }
        else if (C === 'C' || C === 'S') { const a = C === 'S' ? (/[CS]/.test(last) ? [2 * x - lx, 2 * y - ly] : [x, y]) : [bx + num(), by + num()], b = [bx + num(), by + num()], e = [bx + num(), by + num()], o = [x, y]; poly(Array.from({ length: 17 }, (_, k) => { const t = k / 16, u = 1 - t; return [0, 1].map(j => u ** 3 * o[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t ** 3 * e[j]); })); [lx, ly] = b; [x, y] = e; }
        else if (C === 'A') {
          let rx = num(), ry = num(); const ph = num() * Math.PI / 180, big = num(), sw = num(), ex = bx + num(), ey = by + num(), co = Math.cos(ph), si = Math.sin(ph), dx = (x - ex) / 2, dy = (y - ey) / 2, u = co * dx + si * dy, v = -si * dx + co * dy, L = u * u / rx / rx + v * v / ry / ry; if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
          const k = (big === sw ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))), cu = k * rx * v / ry, cv = -k * ry * u / rx, t0 = Math.atan2((v - cv) / ry, (u - cu) / rx); let t1 = Math.atan2((-v - cv) / ry, (-u - cu) / rx); if (sw && t1 < t0) t1 += 2 * Math.PI; if (!sw && t1 > t0) t1 -= 2 * Math.PI;
          oval(co * cu - si * cv + (x + ex) / 2, si * cu + co * cv + (y + ey) / 2, rx, ry, t0, t1, ph); x = ex; y = ey;
        } else throw Error('icon path command ' + c);
        last = C;
      }
    }
  }
  return S;
}
module.exports = (svg, color, n) => {
  const S = segments(svg), bg = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)), ink = [23, 20, 10], k = n * .58 / 24, off = n * .21, half = k * .95, raw = Buffer.alloc((n * 3 + 1) * n);
  const Z = S.map(s => s.map(v => v * k + off));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let d = 1e9; for (const [a, b, c, e] of Z) { const px = x + .5, py = y + .5, ux = c - a, uy = e - b, L = ux * ux + uy * uy, t = L ? Math.max(0, Math.min(1, ((px - a) * ux + (py - b) * uy) / L)) : 0, q = Math.hypot(px - a - t * ux, py - b - t * uy); if (q < d) d = q; }
    const m = Math.max(0, Math.min(1, half - d + .5)), o = y * (n * 3 + 1) + 1 + x * 3; for (let j = 0; j < 3; j++) raw[o + j] = Math.round(bg[j] * (1 - m) + ink[j] * m);
  }
  const chunk = (t, b) => { const h = Buffer.alloc(4), c = Buffer.alloc(4), body = Buffer.concat([Buffer.from(t), b]); h.writeUInt32BE(b.length); c.writeUInt32BE(crc(body)); return Buffer.concat([h, body, c]); }, H = Buffer.alloc(13); H.writeUInt32BE(n, 0); H.writeUInt32BE(n, 4); H[8] = 8; H[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; };
