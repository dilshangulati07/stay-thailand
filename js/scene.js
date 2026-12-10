// Gold-leaf line scenes, in the manner of lai rod nam lacquer panels.
// A hotel without a free photo still gets a picture of its view: river, sea,
// garden, city, mountain or pool, varied a little by the hotel's own id.
const GOLD = '#D2AE6D';
const HI = '#EBCF95';

function seeded(str) {
  let h = 2166136261;
  for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}
const f = (n) => (+n).toFixed(1);

function waves(r, y0, rows, gap, amp, op = 0.55) {
  let s = '';
  for (let i = 0; i < rows; i++) {
    const y = y0 + i * gap; const a = amp * (0.6 + r() * 0.6); const w = 34 + r() * 22; const off = r() * w;
    let d = `M${f(-off)} ${f(y)}`;
    for (let x = -off; x < 420; x += w) d += ` q${f(w / 4)} ${f(-a)} ${f(w / 2)} 0 t${f(w / 2)} 0`;
    s += `<path d="${d}" opacity="${f(op - i * 0.04)}"/>`;
  }
  return s;
}
function sun(cx, cy, rad) {
  cx = +cx; cy = +cy;
  let s = `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${GOLD}" fill-opacity=".12" stroke="${HI}"/>`;
  for (let i = 1; i <= 3; i++) s += `<circle cx="${cx}" cy="${cy}" r="${rad + i * 9}" opacity="${f(0.45 - i * 0.12)}"/>`;
  return s;
}
function karst(r, base, count) {
  // limestone islands: steep sides, a lumpy top, wider than they are tall
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = 40 + r() * 320; const w = 70 + r() * 90; const h = 45 + r() * 70;
    const l = x - w / 2; const rt = x + w / 2;
    s += `<path d="M${f(l)} ${base} C${f(l + w * 0.02)} ${f(base - h * 0.8)} ${f(l + w * 0.12)} ${f(base - h)} ${f(l + w * 0.3)} ${f(base - h * 0.95)} S${f(l + w * 0.5)} ${f(base - h * (0.8 + r() * 0.3))} ${f(l + w * 0.65)} ${f(base - h * 0.85)} S${f(rt - w * 0.05)} ${f(base - h * 0.55)} ${f(rt)} ${base}" fill="#16110D"/>`;
    s += `<path d="M${f(l + w * 0.2)} ${f(base - h * 0.7)} q${f(w * 0.05)} ${f(h * 0.3)} 0 ${f(h * 0.6)} M${f(l + w * 0.55)} ${f(base - h * 0.6)} q${f(-w * 0.04)} ${f(h * 0.25)} 0 ${f(h * 0.5)}" opacity=".45"/>`;
  }
  return s;
}
function skyline(r, base, tall) {
  let s = ''; let x = -10;
  while (x < 410) {
    const w = 18 + r() * 30; const h = 30 + r() * (tall ? 150 : 90);
    s += `<rect x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}" fill="#16110D"/>`;
    for (let wy = base - h + 8; wy < base - 6; wy += 11) {
      for (let wx = x + 5; wx < x + w - 4; wx += 8) if (r() > 0.55) s += `<rect x="${f(wx)}" y="${f(wy)}" width="2.4" height="3.6" fill="${HI}" stroke="none" opacity="${f(0.35 + r() * 0.5)}"/>`;
    }
    x += w + 2 + r() * 6;
  }
  return s;
}
function ridges(r, base) {
  let s = '';
  for (let i = 3; i >= 0; i--) {
    const y = base - 30 - i * 30; let d = `M-10 ${f(y)}`; let x = -10;
    while (x < 420) { const w = 50 + r() * 70; const peak = y - 20 - r() * 45; d += ` Q${f(x + w / 2)} ${f(peak)} ${f(x + w)} ${f(y - r() * 10)}`; x += w; }
    d += ' L420 310 L-10 310Z';
    s += `<path d="${d}" fill="#16110D" opacity="${f(0.55 + (3 - i) * 0.15)}" stroke-opacity="${f(1 - i * 0.2)}"/>`;
  }
  return s;
}
function fronds(r, cx, cy, n, len) {
  cx = +cx; cy = +cy;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI + (i / (n - 1)) * Math.PI + (r() - 0.5) * 0.3;
    const ex = cx + Math.cos(a) * len; const ey = cy + Math.sin(a) * len * 0.75 + len * 0.35;
    const mx = cx + Math.cos(a) * len * 0.5; const my = cy + Math.sin(a) * len * 0.6 - 10;
    s += `<path d="M${cx} ${cy} Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}"/>`;
    for (let k = 0.25; k < 0.95; k += 0.12) {
      const px = cx + (ex - cx) * k; const py = cy + (ey - cy) * k - Math.sin(k * Math.PI) * 10;
      s += `<path d="M${f(px)} ${f(py)} l${f(Math.cos(a + 1.2) * 9)} ${f(Math.sin(a + 1.2) * 9)}" opacity=".7"/>`;
    }
  }
  return s;
}
function frangipani(cx, cy, size) {
  cx = +cx; cy = +cy;
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s += `<ellipse cx="${f(cx + Math.cos(a) * size * 0.55)}" cy="${f(cy + Math.sin(a) * size * 0.55)}" rx="${f(size * 0.55)}" ry="${f(size * 0.3)}" transform="rotate(${f(a * 57.3 + 20)} ${f(cx + Math.cos(a) * size * 0.55)} ${f(cy + Math.sin(a) * size * 0.55)})" fill="${GOLD}" fill-opacity=".08"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${f(size * 0.16)}" fill="${HI}" stroke="none"/>`;
}
function boat(x, y) {
  x = +x; y = +y;
  return `<path d="M${x} ${y} q30 10 70 0 l8 -9 M${x} ${y} l-6 -7 M${x + 20} ${y + 2} v-10 h22 v8" />`;
}
function stupa(x, base, h) {
  x = +x;
  return `<path d="M${x} ${f(base - h)} C${x - 4} ${f(base - h * 0.55)} ${x - h * 0.22} ${f(base - h * 0.25)} ${f(x - h * 0.3)} ${base} M${x} ${f(base - h)} C${x + 4} ${f(base - h * 0.55)} ${x + h * 0.22} ${f(base - h * 0.25)} ${f(x + h * 0.3)} ${base}" fill="#16110D"/>`;
}

export function sceneKind(h) {
  const v = h.views || [];
  for (const k of ['sea', 'river', 'mountain', 'garden', 'pool', 'city']) if (v.includes(k)) return k;
  if ((h.features || []).includes('beach')) return 'sea';
  return h.floors >= 15 || !h.views ? 'city' : 'garden';
}

let uid = 0;
export function scene(h, kind = sceneKind(h)) {
  const gid = `sg${uid++}`;
  const r = seeded(h.id || h.qid || h.name);
  let body = '';
  const sky = { sea: '#2A1D14', river: '#1F1712', mountain: '#1C1A14', garden: '#191811', pool: '#1A1713', city: '#1E1611' }[kind];
  if (kind === 'sea') {
    body += sun(f(90 + r() * 220), f(110 + r() * 30), 22 + r() * 10);
    body += karst(r, 205, 2 + Math.floor(r() * 3));
    body += `<path d="M0 205 H400" stroke="${HI}" opacity=".8"/>`;
    body += waves(r, 222, 7, 12, 4);
  } else if (kind === 'river') {
    body += `<path d="M${f(260 + r() * 80)} 60 a22 22 0 1 0 14 40 a18 18 0 1 1 -14 -40z" fill="${GOLD}" fill-opacity=".15" stroke="${HI}"/>`;
    body += skyline(r, 190, false);
    body += stupa(f(70 + r() * 60), 190, 120);
    body += `<path d="M0 190 H400" stroke="${HI}" opacity=".8"/>`;
    body += waves(r, 208, 7, 13, 3.5);
    body += boat(f(150 + r() * 120), 252);
  } else if (kind === 'mountain') {
    body += sun(f(80 + r() * 240), 90, 18);
    body += ridges(r, 230);
    body += waves(r, 250, 4, 14, 2.5, 0.35);
  } else if (kind === 'garden') {
    const p1 = 70 + r() * 60; const p2 = 260 + r() * 80;
    body += `<path d="M${f(p1 + 25)} 300 C${f(p1 + 20)} 230 ${f(p1 - 5)} 170 ${f(p1)} 120"/><path d="M${f(p2 - 20)} 300 C${f(p2 - 15)} 220 ${f(p2 + 8)} 140 ${f(p2)} 90"/>`;
    body += fronds(r, f(p1), 120, 9, 100);
    body += fronds(r, f(p2), 90, 8, 90);
    body += frangipani(f(200 + r() * 40), f(210 + r() * 30), 24);
    body += frangipani(f(70 + r() * 30), 250, 16);
  } else if (kind === 'pool') {
    body += `<rect x="40" y="170" width="320" height="100" rx="4" fill="${GOLD}" fill-opacity=".06" stroke="${HI}"/>`;
    body += waves(r, 190, 6, 13, 3, 0.45);
    body += `<path d="M${f(300 + r() * 40)} 170 C${f(305 + r() * 30)} 130 ${f(290 + r() * 20)} 90 ${f(310 + r() * 20)} 60"/>`;
    body += fronds(r, 312, 60, 7, 70);
    body += sun(110, 80, 16);
  } else {
    body += `<path d="M${f(280 + r() * 60)} 50 a18 18 0 1 0 12 32 a14 14 0 1 1 -12 -32z" fill="${GOLD}" fill-opacity=".15" stroke="${HI}"/>`;
    body += skyline(r, 270, true);
    body += `<path d="M0 270 H400" stroke="${HI}" opacity=".7"/>`;
  }
  // a thin double frame, like the border of a lacquer panel
  const frame = '<rect x="10" y="10" width="380" height="280" rx="6" opacity=".35"/><rect x="16" y="16" width="368" height="268" rx="4" opacity=".18"/>';
  return `<svg class="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="${gid}" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="#120E0B"/></radialGradient></defs>
    <rect width="400" height="300" fill="url(#${gid})"/>
    <g fill="none" stroke="${GOLD}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${body}${frame}</g>
  </svg>`;
}
