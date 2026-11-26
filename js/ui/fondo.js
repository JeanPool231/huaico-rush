// Huaico Rush · fondo del barrio a la altura de la calle (título, intro y escenas de entrada).
// Genera un SVG 1280×720: cerros con la quebrada, calle en perspectiva, casas de colores,
// el huaico (lodo, tronco, llanta, calamina, tejas volando), postes y lluvia.
//
// opciones: { dim: 0..1 oscurecer, rayo: bool, capa: 'todo'|'sinHuaico'|'soloHuaico', zf: distancia del huaico }

const f1 = (n) => n.toFixed(1);

export function fondoSVG({ dim = 0.12, rayo = true, capa = 'todo', zf = 22 } = {}) {
  const base = capa !== 'soloHuaico';
  const lodo = capa !== 'sinHuaico';
  const F = 620, VX = 640, VY = 300, CH = 5.5, ZF = zf;
  const P = (x, h, z) => [VX + (F * x) / z, VY + (F * (CH - h)) / z];
  const pts = (a) => a.map((p) => { const q = P(p[0], p[1], p[2]); return f1(q[0]) + ',' + f1(q[1]); }).join(' ');
  const quad = (a) => 'M' + a.map((p) => { const q = P(p[0], p[1], p[2]); return f1(q[0]) + ' ' + f1(q[1]); }).join(' L') + ' Z ';
  const pp = (x, h, z) => { const q = P(x, h, z); return f1(q[0]) + ' ' + f1(q[1]); };
  let seed = 11;
  const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const mix = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    let R = n >> 16, G = (n >> 8) & 255, B = n & 255;
    const t = f < 0 ? 0 : 255, k = Math.abs(f);
    R = Math.round(R + (t - R) * k); G = Math.round(G + (t - G) * k); B = Math.round(B + (t - B) * k);
    return '#' + ((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1);
  };

  // ---------- casas ----------
  const WALLS = ['#E9C46A', '#8ECAE6', '#F4A582', '#7FC8B6', '#C8664A', '#EADBC8'];
  const casas = [];
  [-1, 1].forEach((sd) => {
    let z = sd < 0 ? 5.2 : 6.4;
    let i = sd < 0 ? 0 : 3;
    while (z < 90) {
      const L = 4.2 + r() * 3.2;
      const H = 3.1 + r() * 1.4 + (r() < 0.3 ? 2.3 : 0);
      const z1 = z, z2 = z + L;
      const X = 4.6 * sd, XO = 11.6 * sd, XR = 8.1 * sd;
      const col = WALLS[i % WALLS.length]; i++;
      let win = '', door = '', primero = true;
      for (let wz = z1 + 0.7; wz + 1.1 < z2 - 0.3; wz += 2.1) {
        if (primero) { door += quad([[X, 0, wz], [X, 0, wz + 0.95], [X, 2.15, wz + 0.95], [X, 2.15, wz]]); primero = false; }
        else win += quad([[X, 1.2, wz], [X, 1.2, wz + 1.1], [X, 2.3, wz + 1.1], [X, 2.3, wz]]);
        if (H > 5) win += quad([[X, 3.5, wz], [X, 3.5, wz + 1.1], [X, 4.5, wz + 1.1], [X, 4.5, wz]]);
      }
      win += quad([[sd * 7.3, 1.2, z1], [sd * 8.9, 1.2, z1], [sd * 8.9, 2.3, z1], [sd * 7.3, 2.3, z1]]);
      casas.push({
        z1,
        wall: pts([[X, 0, z1], [X, 0, z2], [X, H, z2], [X, H, z1]]),
        front: pts([[X, 0, z1], [XO, 0, z1], [XO, H, z1], [XR, H + 1.9, z1], [X, H, z1]]),
        roof: pts([[sd * 4.2, H - 0.15, z1 - 0.35], [sd * 4.2, H - 0.15, z2 + 0.35], [XR, H + 1.9, z2 + 0.35], [XR, H + 1.9, z1 - 0.35]]),
        win, door, col, shade: mix(col, -0.25), roofCol: r() < 0.55 ? '#9C4A32' : '#8A8C8E',
      });
      z = z2 + 0.9 + r() * 0.9;
    }
  });
  casas.sort((a, b) => b.z1 - a.z1);
  const casa = (h, cerca) => {
    const w = cerca ? 1.2 : 0.8;
    return `<polygon points="${h.wall}" fill="${h.col}" stroke="#2A1D12" stroke-width="${w}" stroke-opacity=".6"/>`
      + `<polygon points="${h.front}" fill="${h.shade}" stroke="#2A1D12" stroke-width="${w}" stroke-opacity=".6"/>`
      + `<path d="${h.win}" fill="#28323E" stroke="#F3E9DA" stroke-width="${cerca ? 1.6 : 1}"/>`
      + `<path d="${h.door}" fill="#5A3A22"/>`
      + `<polygon points="${h.roof}" fill="${h.roofCol}" stroke="#2A1D12" stroke-width="${w}" stroke-opacity=".7"/>`;
  };

  // ---------- cerros y casitas en las laderas ----------
  const FR = [[0, 300], [0, 230], [120, 205], [240, 225], [380, 190], [500, 230], [590, 245], [625, 262], [640, 268], [655, 262], [700, 240], [800, 205], [920, 230], [1050, 195], [1170, 225], [1280, 210], [1280, 300]];
  const yAt = (x) => { for (let k = 1; k < FR.length - 2; k++) { const a = FR[k], b = FR[k + 1]; if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return 230; };
  const TINY = ['#B9A27A', '#9FB0B5', '#B48A72', '#A9A08A', '#8E9A86', '#C2B49A'];
  let casitas = '';
  for (let k = 0; k < 46; k++) {
    const x = r() < 0.5 ? 20 + r() * 540 : 720 + r() * 540;
    const y = Math.min(288, yAt(x) + 6 + r() * 44);
    casitas += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(7 + r() * 6)}" height="${f1(5 + r() * 3)}" fill="${TINY[k % TINY.length]}"/>`;
  }

  // ---------- calle ----------
  let rayas = '';
  for (let z = 5; z < ZF - 1; z += 2.6) for (const lx of [-1.33, 1.33]) rayas += quad([[lx - 0.08, 0, z], [lx + 0.08, 0, z], [lx + 0.08, 0, z + 1.3], [lx - 0.08, 0, z + 1.3]]);
  const charcos = [[-2.3, 7.5, 1.6], [1.8, 11, 1.3], [-0.5, 15, 1.1], [2.7, 6.6, 1.0], [-2.9, 13, 0.8]].map((d) => {
    const c = P(d[0], 0, d[1]), a = P(d[0], 0, d[1] - d[2] * 0.4), b = P(d[0], 0, d[1] + d[2] * 0.4);
    return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1((F * d[2]) / d[1])}" ry="${f1((a[1] - b[1]) / 2)}" fill="#9FA9B0" opacity=".28"/>`;
  }).join('');

  // ---------- huaico ----------
  const fr = [], top = [], mid = [];
  for (let k = 0; k <= 28; k++) {
    const x = -4.9 + k * 0.35;
    const zf2 = ZF + 0.5 * Math.sin(x * 1.9) + 0.3 * Math.sin(x * 4.1);
    const h = 3.0 + 0.45 * Math.sin(x * 2.4 + 1) + 0.25 * Math.sin(x * 5.3);
    fr.push([x, 0, zf2]); top.push([x, h, zf2 + 0.5]); mid.push([x, h * 0.6, zf2 + 0.2]);
  }
  const lineD = (a) => 'M' + a.map((p) => pp(p[0], p[1], p[2])).join(' L');
  const rocas = [[-3.1, 1.6], [-0.6, 2.3], [1.7, 1.2], [3.5, 2.0], [-1.9, 0.9]].map((d) => { const q = P(d[0], d[1], ZF + 0.1); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1((F * 0.3) / ZF)}" fill="#5C5650" stroke="#2A2420" stroke-width="1.5"/>`; }).join('');
  const l1 = P(-2.4, 2.7, ZF + 0.4), l2 = P(-0.4, 3.4, ZF + 0.4), tq = P(2.6, 2.6, ZF + 0.3), sc = P(0.9, 3.7, ZF + 0.6);
  const calamina = [[-16, -6], [14, -13], [18, -3], [-12, 4]].map((o) => f1(sc[0] + o[0]) + ',' + f1(sc[1] + o[1])).join(' ');
  const BITS = ['#9C4A32', '#B5553C', '#8A6A45', '#A3A8AD'];
  let tejas = '';
  for (let k = 0; k < 24; k++) {
    const sd = k % 2 ? 1 : -1, b = P(sd * 5.3, 4.0, ZF + 1.5);
    const x = b[0] + (r() - 0.5) * 110, y = b[1] - r() * 80, w = 4 + r() * 6, h = 3 + r() * 3;
    tejas += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${BITS[k % 4]}" transform="rotate(${f1(r() * 180)} ${f1(x + w / 2)} ${f1(y + h / 2)})"/>`;
  }
  let polvo = '';
  [-1, 1].forEach((sd) => { for (let k = 0; k < 3; k++) { const q = P(sd * (5.0 + k * 0.8), 3.6 + k * 0.6, ZF + 1 + k * 2); polvo += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(46 + r() * 34)}" ry="${f1(18 + r() * 14)}" fill="#A8957D" opacity=".3"/>`; } });
  const dc = P(0, 4.6, ZF + 4);
  polvo += `<ellipse cx="${f1(dc[0])}" cy="${f1(dc[1])}" rx="170" ry="26" fill="#A8957D" opacity=".2"/>`;

  const postes = [[1, 8], [-1, 12.5], [1, 17]].filter((d) => d[1] < ZF - 1).map(([s, z]) => {
    const a = P(s * 4.3, 0, z), b = P(s * 4.3, 5.4, z), c = P(s * 3.5, 5.4, z);
    return `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#2E2A26" stroke-width="${f1((F * 0.14) / z)}"/>`
      + `<line x1="${f1(b[0])}" y1="${f1(b[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="#2E2A26" stroke-width="${f1((F * 0.08) / z)}"/>`
      + `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1((F * 0.22) / z)}" ry="${f1((F * 0.1) / z)}" fill="#FFE2A0"/>`;
  }).join('');

  let lluvia = '';
  for (let k = 0; k < 190; k++) { const x = r() * 1340, y = r() * 720, l = 14 + r() * 22; lluvia += `M${f1(x)} ${f1(y)} l${f1(-l * 0.22)} ${f1(l)} `; }

  const lejos = casas.filter((h) => h.z1 >= ZF), cerca = casas.filter((h) => h.z1 < ZF);
  const s = [];
  s.push(`<svg viewBox="0 0 1280 720" width="1280" height="720" aria-hidden="true" style="position:absolute;left:0;top:0;display:block">`);
  s.push(`<defs>
<linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151419"/><stop offset=".65" stop-color="#36312F"/><stop offset="1" stop-color="#5A4F46"/></linearGradient>
<linearGradient id="fMud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5030"/><stop offset=".45" stop-color="#3A2210"/><stop offset="1" stop-color="#1A0E05"/></linearGradient>
<linearGradient id="fMudTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A180B"/><stop offset="1" stop-color="#4A2E17"/></linearGradient>
<linearGradient id="fMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C8B78" stop-opacity="0"/><stop offset=".5" stop-color="#9C8B78" stop-opacity=".3"/><stop offset="1" stop-color="#9C8B78" stop-opacity="0"/></linearGradient>
<linearGradient id="fStreet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A4036"/><stop offset="1" stop-color="#75664F"/></linearGradient>
<radialGradient id="fVig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<radialGradient id="fFlash" cx=".78" cy=".05" r=".5"><stop offset="0" stop-color="#E8E2FF" stop-opacity=".35"/><stop offset="1" stop-color="#E8E2FF" stop-opacity="0"/></radialGradient>
</defs>`);
  if (base) {
    s.push('<rect width="1280" height="330" fill="url(#fSky)"/>');
    if (rayo) s.push('<rect width="1280" height="330" fill="url(#fFlash)"/><path d="M1004 0 L986 52 L1000 54 L972 118 L990 120 L962 176" fill="none" stroke="#E8E2FF" stroke-width="10" stroke-opacity=".25" stroke-linejoin="round"/><path d="M1004 0 L986 52 L1000 54 L972 118 L990 120 L962 176" fill="none" stroke="#FFFBEF" stroke-width="3" stroke-linejoin="round"/>');
    s.push('<g fill="#222027" opacity=".9"><ellipse cx="120" cy="20" rx="260" ry="60"/><ellipse cx="520" cy="0" rx="320" ry="55"/><ellipse cx="900" cy="14" rx="240" ry="48"/><ellipse cx="1220" cy="30" rx="220" ry="64"/></g>');
    s.push('<polygon points="0,300 0,190 90,170 200,120 300,150 420,105 520,150 590,190 640,215 700,180 790,130 900,160 1010,110 1120,150 1210,130 1280,150 1280,300" fill="#574C43"/>');
    s.push(`<polygon points="${FR.map((p) => p.join(',')).join(' ')}" fill="#43372D"/>${casitas}`);
  }
  if (lodo) s.push('<path d="M630 262 Q638 282 614 302 L668 302 Q648 282 652 262 Z" fill="#3A2210"/><path d="M636 266 Q640 284 626 300" fill="none" stroke="#8A6A45" stroke-width="2" opacity=".6"/>');
  if (base) {
    s.push('<rect y="262" width="1280" height="70" fill="url(#fMist)"/>');
    s.push(`<polygon points="${pts([[-4, 0, 4.5], [4, 0, 4.5], [4, 0, 400], [-4, 0, 400]])}" fill="url(#fStreet)"/>`);
    s.push(`<polygon points="${pts([[-4.6, 0, 4.5], [-4, 0, 4.5], [-4, 0, 400], [-4.6, 0, 400]])}" fill="#8E826F"/>`);
    s.push(`<polygon points="${pts([[4, 0, 4.5], [4.6, 0, 4.5], [4.6, 0, 400], [4, 0, 400]])}" fill="#8E826F"/>`);
    s.push(`<path d="M${pp(-4, 0, 4.5)} L${pp(-4, 0, 400)} M${pp(4, 0, 4.5)} L${pp(4, 0, 400)}" fill="none" stroke="#5A4E40" stroke-width="2"/>`);
    s.push(`<path d="${rayas}" fill="#E8D9C2" opacity=".75"/>${charcos}`);
    s.push(lejos.map((h) => casa(h, false)).join(''));
  }
  if (lodo) {
    s.push(`<polygon points="${pts([[-4.6, 0, ZF], [-4.6, 0, 140], [-4.6, 2.9, 140], [-4.6, 2.9, ZF]])}" fill="#3A2210" opacity=".92"/>`);
    s.push(`<polygon points="${pts([[4.6, 0, ZF], [4.6, 0, 140], [4.6, 2.9, 140], [4.6, 2.9, ZF]])}" fill="#3A2210" opacity=".92"/>`);
    s.push(`<polygon points="${pts(top.concat([[4.9, 3.4, 160], [-4.9, 3.4, 160]]))}" fill="url(#fMudTop)"/>${polvo}`);
    s.push(`<polygon points="${pts(fr.concat(top.slice().reverse()))}" fill="url(#fMud)"/>`);
    s.push(`<path d="${lineD(mid)}" fill="none" stroke="#8A6A45" stroke-width="2.5" opacity=".7"/><path d="${lineD(top)}" fill="none" stroke="#D9C7A8" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`);
    s.push(`<line x1="${f1(l1[0])}" y1="${f1(l1[1])}" x2="${f1(l2[0])}" y2="${f1(l2[1])}" stroke="#3A2414" stroke-width="12" stroke-linecap="round"/><line x1="${f1(l1[0])}" y1="${f1(l1[1])}" x2="${f1(l2[0])}" y2="${f1(l2[1])}" stroke="#7A5230" stroke-width="8" stroke-linecap="round"/>`);
    s.push(`<circle cx="${f1(tq[0])}" cy="${f1(tq[1])}" r="8" fill="none" stroke="#141010" stroke-width="5"/><polygon points="${calamina}" fill="#A3A8AD" stroke="#5E6368" stroke-width="1.5"/>${rocas}${tejas}`);
  }
  if (base) {
    s.push(cerca.map((h) => casa(h, true)).join(''));
    s.push(postes);
    s.push(`<path d="${lluvia}" stroke="#C9D3DC" stroke-width="1.4" stroke-linecap="round" opacity=".32"/>`);
    s.push('<rect width="1280" height="720" fill="url(#fVig)"/>');
    s.push(`<rect width="1280" height="720" fill="#0B0704" opacity="${dim}"/>`);
  }
  s.push('</svg>');
  // ids únicos: el mismo fondo aparece varias veces en la página (y algunos están ocultos)
  const u = 'f' + (contador++).toString(36);
  return s.join('').replace(/id="f/g, `id="${u}`).replace(/url\(#f/g, `url(#${u}`);
}
let contador = 0;
