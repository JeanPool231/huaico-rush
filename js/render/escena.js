// Huaico Rush · render de la escena a 45° en un <canvas> 1280×720.
// Es el mismo dibujo del mockup (animacion-huaico.html), pero manejado por el estado del juego:
// el avance del mundo, el huaico, los obstáculos, los objetos y el personaje.
//
// Cómo funciona: cada frame se arma una lista de figuras (caminos SVG + color) de atrás hacia
// adelante ("algoritmo del pintor") y se pintan con Path2D.

import { P, K, CAM } from './proyeccion.js?v=5';
import { PZ, frenteHuaico } from '../game/mundo.js?v=5';
import { dibujarPersonaje, dibujarSprite } from './sprites.js?v=5';

// ---------- utilidades ----------
const frac = (v) => v - Math.floor(v);
const wrap = (v, a, b) => { const L = b - a; return a + ((((v - a) % L) + L) % L); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function mix(hex, f) {
  let r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  if (f < 1) { r *= f; g *= f; b *= f; } else { const k = f - 1; r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let q = s; q = Math.imul(q ^ (q >>> 15), q | 1); q ^= q + Math.imul(q ^ (q >>> 7), q | 61); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
}
const dPts = (ps, close) => { let d = ''; for (let i = 0; i < ps.length; i++) d += (i ? 'L' : 'M') + ps[i][0].toFixed(0) + ' ' + ps[i][1].toFixed(0); return close ? d + 'Z' : d; };
const dEll = (cx, cy, rx, ry) => 'M' + (cx - rx).toFixed(0) + ' ' + cy.toFixed(0) + 'a' + rx.toFixed(0) + ' ' + ry.toFixed(0) + ' 0 1 0 ' + (2 * rx).toFixed(0) + ' 0a' + rx.toFixed(0) + ' ' + ry.toFixed(0) + ' 0 1 0 ' + (-2 * rx).toFixed(0) + ' 0Z';

const LIGHT = nrm([0.5, 1, -0.6]);
const CAMV = [0, CAM.CH, CAM.CZ];
const WALLS = ['#E9C46A', '#8ECAE6', '#F2A69A', '#A8D5B0', '#DCCFBC', '#B5653A', '#C9A0DC', '#F4D35E'];
const ROOFS = ['#A8442A', '#8F989D', '#8A3A22', '#B85A35'];

// ---------- datos fijos (generados una vez con semilla) ----------
const PRE = (() => {
  const R = rng(11), pre = {};
  pre.houses = [];
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const k = (side > 0 ? 4 : 0) + i;
    pre.houses.push({ side, z: -6.5 + i * 4.5 + (side > 0 ? 2.2 : 0), h: [2.6, 2.9, 3.2][k % 3], r: [1.2, 1.5, 1.7][(k * 2) % 3], wall: WALLS[(k * 3) % 8], roof: ROOFS[k % 4], cal: k % 4 === 1 });
  }
  pre.streaks = []; for (let i = 0; i < 12; i++) pre.streaks.push([R() * 8 - 4, R() * 18 - 6, 0.6 + R()]);
  pre.puddles = [[-3.2, 3.2, 0.6], [2.4, 8.2, 0.5], [0.8, -1.2, 0.7], [-1.2, 12.3, 0.45]];
  pre.rocks = []; for (let i = 0; i < 8; i++) pre.rocks.push({ x: -9 + i * 2.5 + R(), ph: R(), r: 0.3 + R() * 0.3, sh: Array.from({ length: 7 }, () => 0.75 + R() * 0.4) });
  pre.splash = []; for (let i = 0; i < 22; i++) pre.splash.push({ x: R() * 20 - 10, ph: R(), s: 0.06 + R() * 0.08, d: 0.8 + R() });
  pre.rain = []; for (let i = 0; i < 60; i++) pre.rain.push([R() * 1300, R() * 760, 18 + R() * 16]);
  const n = 7, rings = [[0, 1, 0], [0.65, 0.85, 0.4], [1.15, 0.38, 0.9]];
  pre.rockShape = rings.map(([h, r, ph]) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2 * Math.PI / n + ph) * r * (0.85 + R() * 0.25), h * (0.9 + R() * 0.2), Math.sin(i * 2 * Math.PI / n + ph) * r * (0.85 + R() * 0.25)]));
  // carretera: arbustos en el cerro y troncos flotando en el río
  const R2 = rng(5);
  pre.arbustos = Array.from({ length: 16 }, () => [6.4 + R2() * 6, R2() * 18 - 6]);
  pre.troncosRio = Array.from({ length: 4 }, () => [-7 - R2() * 7, R2() * 18 - 6]);
  return pre;
})();

const ETIQUETAS = {
  roca: 'CAMBIA DE CARRIL', tronco: 'SALTA', barrera: 'DESLÍZATE',
  auto: 'CAMBIA DE CARRIL', poste: 'SALTA', charco: 'LODO: TE FRENA', cables: 'DESLÍZATE',
};
// colores de suelo por escenario: [tierra, vereda, borde, pista]
const PALETAS = {
  barrio: ['#96775C', '#C7AF94', '#F0D9B6', '#526066'],
  carretera: ['#BB7849', '#956F50', '#ECC16E', '#544E4A'],
  noche: ['#27364D', '#465266', '#B3CBCD', '#485465'],
};

export class RenderEscena {
  constructor(ctx) {
    this.ctx = ctx;
    const vig = ctx.createRadialGradient(640, 396, 0, 640, 396, 980);
    vig.addColorStop(0.6, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    this.vineta = vig;
    const roja = ctx.createRadialGradient(640, 360, 200, 640, 360, 900);
    roja.addColorStop(0, 'rgba(198,40,40,0)');
    roja.addColorStop(1, 'rgba(198,40,40,0.55)');
    this.roja = roja;
    const atardecer = ctx.createLinearGradient(0, 0, 0, 720);
    atardecer.addColorStop(0, 'rgba(255,122,46,0.42)');
    atardecer.addColorStop(0.55, 'rgba(255,154,74,0.12)');
    atardecer.addColorStop(1, 'rgba(255,154,74,0)');
    this.atardecer = atardecer;
    // capa aparte para la oscuridad de la noche (se le "recorta" la luz)
    this.capaNoche = document.createElement('canvas');
    this.capaNoche.width = 1280;
    this.capaNoche.height = 720;
  }

  /**
   * Noche sin luz eléctrica: todo oscuro salvo un círculo alrededor del personaje.
   * Con linterna se abre además un cono de luz hacia abajo (de donde vienen los obstáculos).
   * Cada ~8 s un relámpago ilumina todo por un instante.
   */
  _oscuridad(cx, cy, linterna, t) {
    const ctx = this.ctx;
    const o = this.capaNoche.getContext('2d');
    const ciclo = t % 8;
    const relampago = ciclo < 0.12 || (ciclo > 0.22 && ciclo < 0.3);
    cx = Math.round(cx);
    const clave = `${cx}/${cy}/${linterna}/${relampago}`;
    if (this.ultimaLuz !== clave) {
      this.ultimaLuz = clave;
      o.globalCompositeOperation = 'source-over';
      o.clearRect(0, 0, 1280, 720);
      o.fillStyle = `rgba(3,5,11,${relampago ? 0.15 : 0.77})`;
      o.fillRect(0, 0, 1280, 720);
      o.globalCompositeOperation = 'destination-out';
      const r = linterna ? 130 : 105;
      const g = o.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      o.fillStyle = g;
      o.beginPath(); o.arc(cx, cy, r, 0, Math.PI * 2); o.fill();
      if (linterna) {
        o.filter = 'blur(18px)';
        o.fillStyle = 'rgba(0,0,0,1)';
        o.beginPath(); o.moveTo(cx - 26, cy + 30); o.lineTo(cx + 26, cy + 30);
        o.lineTo(cx + 330, 760); o.lineTo(cx - 330, 760); o.closePath(); o.fill();
        o.filter = 'none';
      }
      o.globalCompositeOperation = 'source-over';
    }
    ctx.fillStyle = 'rgba(10,19,48,0.3)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.drawImage(this.capaNoche, 0, 0);
    if (linterna) {
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = '#FFF1B8';
      ctx.beginPath(); ctx.moveTo(cx - 26, cy + 30); ctx.lineTo(cx + 26, cy + 30); ctx.lineTo(cx + 330, 760); ctx.lineTo(cx - 330, 760); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /**
   * est = { t, avance, huaicoOff, obstaculos, items, jugador:{x, saltoP, duck, golpe, runT, casco},
   *         seguidores, extra, alarma, etiquetas }
   */
  dibujar(est) {
    const ctx = this.ctx;
    const { t, avance, huaicoOff } = est;
    const esc = est.escenario || 'barrio';
    const PAL = PALETAS[esc] || PALETAS.barrio;
    const VENTANA = esc === 'noche' ? '#141A24' : '#2F3F4C'; // de noche no hay luz en las casas
    const zf = (x) => frenteHuaico(x, t, huaicoOff);

    const back = [], front = [];
    let L = back;
    const add = (d, f, s, w, o, da, dof) => L.push({ d, f: f || null, s: s || null, w: w || 0, o: o == null ? 1 : o, da: da || null, dof: dof || 0 });
    const poly = (p3, f, s, w, o) => add(dPts(p3.map((p) => P(p[0], p[1], p[2])), true), f, s, w, o);
    const line3 = (p3, s, w, o, da, dof) => add(dPts(p3.map((p) => P(p[0], p[1], p[2])), false), null, s, w, o, da, dof);
    const solid = (faces, center, stroke, sw) => {
      for (const [f, col] of faces) {
        const fc = [0, 1, 2].map((i) => f.reduce((a, p) => a + p[i], 0) / f.length);
        let n = cross(sub(f[1], f[0]), sub(f[2], f[0]));
        if (dot(n, sub(fc, center)) < 0) n = [-n[0], -n[1], -n[2]];
        if (dot(n, sub(CAMV, fc)) <= 0) continue;
        poly(f, mix(col, 0.62 + 0.5 * Math.max(0, dot(nrm(n), LIGHT))), stroke, sw);
      }
    };
    const box = (x0, x1, h0, h1, z0, z1, col, st) => {
      solid([[[[x0, h0, z0], [x1, h0, z0], [x1, h1, z0], [x0, h1, z0]], col], [[[x0, h1, z0], [x1, h1, z0], [x1, h1, z1], [x0, h1, z1]], col],
        [[[x0, h0, z0], [x0, h0, z1], [x0, h1, z1], [x0, h1, z0]], col], [[[x1, h0, z0], [x1, h0, z1], [x1, h1, z1], [x1, h1, z0]], col]],
      [(x0 + x1) / 2, (h0 + h1) / 2, (z0 + z1) / 2], st, 1.2);
    };

    // ---------- suelo ----------
    poly([[-30, 0, -6], [30, 0, -6], [30, 0, 30], [-30, 0, 30]], PAL[0]);
    poly([[-5.4, 0, -6], [5.4, 0, -6], [5.4, 0, 30], [-5.4, 0, 30]], PAL[1]);
    for (const sx of [-1, 1]) poly([[sx * 4.5, 0, -6], [sx * 4.62, 0, -6], [sx * 4.62, 0, 30], [sx * 4.5, 0, 30]], PAL[2]);
    poly([[-4.5, 0, -6], [4.5, 0, -6], [4.5, 0, 30], [-4.5, 0, 30]], PAL[3]);
    if (esc === 'barrio') {
      for (let i = 0; i < 9; i++) {
        const z = wrap(i * 2 + avance, -6, 12);
        for (const side of [-1, 1]) line3([[side * 4.62, 0, z], [side * 5.4, 0, z]], '#826F60', 2);
      }
    }
    if (esc === 'carretera') {
      // río desbordado a la izquierda
      poly([[-5.4, 0, -6], [-30, 0, -6], [-30, 0, 30], [-5.4, 0, 30]], '#506B69');
      poly([[-5.4, 0, -6], [-6.0, 0, -6], [-6.0, 0, 30], [-5.4, 0, 30]], '#7A5A3A');
      for (const xr of [-7.2, -9.6, -12.2, -15]) {
        const pts = []; for (let z = -6; z <= 30; z += 1) pts.push([xr + 0.25 * Math.sin(z * 0.8 + t * 3 + xr), 0.01, z]);
        line3(pts, '#C0CCC0', 4, 0.85, [30, 18], -t * 90 - avance * 40);
      }
      for (const [xr, z0] of PRE.troncosRio) {
        const z = wrap(z0 + avance * 1.3, -6, 12), c = P(xr, 0.05, z), kk = K(xr, 0, z);
        add(dPts([[c[0] - kk * 0.6, c[1]], [c[0] + kk * 0.6, c[1] - kk * 0.1]]), null, '#4A2E16', kk * 0.18);
      }
      // cerro a la derecha
      poly([[5.6, 0, -6], [5.6, 0, 30], [13, 4.5, 30], [13, 4.5, -6]], '#8A5A34', '#5E3A1E', 1);
      for (let i = 0; i < 5; i++) {
        const z = wrap(i * 3.6 + avance, -6, 12);
        poly([[5.62, 0.04, z], [8.8, 2.0, z + 1.7], [11.5, 3.65, z - 1.1], [8.4, 1.74, z - 0.35]], '#A06F46');
      }
      for (const hh of [1.1, 2.2, 3.3]) { const x = 5.6 + (hh * 7.4) / 4.5; line3([[x, hh, -6], [x, hh, 30]], '#6E4426', 3, 0.8); }
      for (const [x, z0] of PRE.arbustos) {
        const z = wrap(z0 + avance, -6, 12), h = ((x - 5.6) * 4.5) / 7.4;
        if (z > zf(x) - 0.4) continue;
        const c = P(x, h, z), kk = K(x, h, z);
        add(dEll(c[0], c[1], kk * 0.32, kk * 0.22), '#5E6B3A', '#3A4422', 1.5);
      }
      // barandas
      for (const sx of [-1, 1]) {
        const xg = sx * 4.85;
        line3([[xg, 0.75, -6], [xg, 0.75, zf(xg) - 0.3]], '#C9CDD1', 5);
        for (let j = 0; j < 10; j++) { const z = wrap(-6 + j * 2 + avance, -6, 14); if (z < zf(xg) - 0.3) line3([[xg, 0, z], [xg, 0.82, z]], '#7A7E82', 4); }
      }
    }
    if (esc === 'noche') {
      for (let i = 0; i < 6; i++) {
        const z = wrap(i * 3 + avance, -6, 12);
        for (const lado of [-1, 1]) {
          const x = lado * 4.54;
          if (z > zf(x)) continue;
          line3([[x, 0, z], [x, 0.54, z]], '#627484', 5);
          line3([[x, 0.36, z], [x, 0.54, z]], '#FFE495', 6);
        }
      }
    }
    for (const [x, z0, l] of PRE.streaks) { const z = wrap(z0 + avance, -6, 12); if (z < zf(x) - 0.5) poly([[x, 0, z], [x + 0.08, 0, z], [x + 0.08, 0, z + l], [x, 0, z + l]], '#8A857D', null, 0, 0.55); }
    for (const lx of [-1.5, 1.5]) for (let j = 0; j < 10; j++) { const z = wrap(-6 + j * 1.8 + avance, -6, 12); if (z < zf(lx) - 0.3) poly([[lx - 0.07, 0, z], [lx + 0.07, 0, z], [lx + 0.07, 0, z + 0.9], [lx - 0.07, 0, z + 0.9]], '#EDE7DA'); }
    for (const [x, z0, r] of PRE.puddles) { const z = wrap(z0 + avance, -6, 12); if (z < zf(x) - 0.6) { const ps = []; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; ps.push([x + r * Math.cos(a) * 1.4, 0, z + r * Math.sin(a)]); } poly(ps, '#5C4630', null, 0, 0.75); } }

    // ---------- huaico ----------
    const iLodo = L.length; // todo lo que sigue es el huaico: se desvanece durante la calma
    const xs = []; for (let i = -44; i <= 44; i++) xs.push(i * 0.5);
    const fr = xs.map((x) => P(x, 0, zf(x)));
    add(dPts(fr.concat(xs.slice().reverse().map((x) => P(x, 0, zf(x) - 1.6))), true), '#2A1A0C', null, 0, 0.35);
    for (const x0 of [-3.4, -0.6, 2.2]) {
      const ln = 1.1 + 0.45 * Math.sin((2 * Math.PI * t) / 1.5 + x0), ps = [];
      for (let a = 0; a <= 12; a++) { const u = (a / 12) * Math.PI; ps.push([x0 + Math.cos(u) * 0.9, 0, zf(x0) - Math.sin(u) * ln]); }
      poly(ps, '#4E2F17');
    }
    let frMax = 0; for (const p of fr) frMax = Math.max(frMax, p[1]);
    this.lodoAlto = Math.round(frMax / 4) * 4; // redondeado: el degradado se reutiliza entre frames
    add(dPts([[fr[0][0], -60]].concat(fr, [[fr[fr.length - 1][0], -60]]), true), 'LODO');
    for (let b = 0; b < 5; b++) {
      const hb = 3.0 - frac(b / 5 + t / 6) * 3.0;
      const col = hb < 0.6 ? '#B08A5E' : hb < 1.3 ? '#7A5230' : hb < 2.1 ? '#5A3A1E' : '#3A2210';
      line3(xs.map((x) => [x, hb + 0.18 * Math.sin(x * 1.3 + hb * 3), zf(x) - hb * 0.25]), col, 5, 0.9);
    }
    line3(xs.map((x) => [x, 0.12 + 0.08 * Math.sin(x * 3), zf(x) - 0.05]), '#C9A77C', 7, 1, [26, 10], -t * 72);
    line3(xs.map((x) => [x, 0.04, zf(x) - 0.16 - 0.10 * Math.sin(x * 4 + t * 5)]), '#F1D2A2', 3, 0.9, [17, 12, 4, 22], -t * 54);
    for (const rk of PRE.rocks) {
      const u = frac(rk.ph + t / 2), h = 3.0 * (1 - u) + 0.2, z = zf(rk.x) - 0.15 - 0.3 * u;
      const c = P(rk.x, h, z), k = K(rk.x, h, z) * rk.r, rot = rk.ph * 6 + Math.PI * t;
      const ps = rk.sh.map((m, i) => { const a = (i * 2 * Math.PI) / 7 + rot; return [c[0] + Math.cos(a) * k * m, c[1] + Math.sin(a) * k * 0.8 * m]; });
      add(dPts(ps, true), '#736E67', '#302824', 2);
      add(dPts([ps[0], ps[1], ps[2], c], true), '#A39582');
    }
    for (const [lx, ph] of [[-5.5, 0], [4.8, 1.7]]) {
      const chh = 1.6 + 0.6 * Math.sin(Math.PI * t + ph), cz = zf(lx) - 0.35, a = ph + (Math.PI * t) / 2, Ln = 1.6;
      const A = P(lx - Ln * Math.cos(a), chh - Ln * 0.5 * Math.sin(a), cz), B = P(lx + Ln * Math.cos(a), chh + Ln * 0.5 * Math.sin(a), cz), w = K(lx, chh, cz) * 0.42;
      add(dPts([A, B]), null, '#2E1B0C', w + 6); add(dPts([A, B]), null, '#7A4E2D', w);
      add(dEll(B[0], B[1], w * 0.45, w * 0.5), '#C08A55', '#2E1B0C', 3);
    }
    {
      const cx = 1.9, chh = 1.5 + 0.4 * Math.sin(Math.PI * t), cz = zf(cx) - 0.4, a = (Math.PI * t) / 3;
      const q = [[-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5]].map(([u, v]) => [cx + u * Math.cos(a) - v * Math.sin(a) * 0.6, chh + u * Math.sin(a) * 0.6 + v * Math.cos(a), cz]);
      poly(q, '#9AA3A8', '#3E474C', 3);
      const c = P(-2.4, 0.9 + 0.3 * Math.abs(Math.sin(Math.PI * t)), zf(-2.4) - 0.4), k = K(-2.4, 1, zf(-2.4));
      add(dEll(c[0], c[1], k * 0.42, k * 0.36), null, '#111', k * 0.2);
    }
    for (const sp of PRE.splash) {
      const u = frac(sp.ph + t / 0.75), z = zf(sp.x) - 0.3 - 1.4 * u * sp.d, h = 0.2 + 3.2 * u * (1 - u);
      const c = P(sp.x, h, z), k = K(sp.x, h, z) * sp.s;
      add(dEll(c[0], c[1], k, k * 0.8), '#5A3719', null, 0, 1 - u * 0.6);
    }

    const alfaLodo = est.lodo ?? 1;
    if (alfaLodo < 1) for (let i = iLodo; i < L.length; i++) L[i].o *= alfaLodo;

    // ---------- casas (las que entran al lodo se cortan y se destruyen) ----------
    const hs = (esc === 'carretera' ? [] : PRE.houses).map((d) => ({ ...d, z0: wrap(d.z + avance, -6.5, 11.5) })).sort((a, b) => b.z0 - a.z0);
    for (const d of hs) {
      const sd = d.side, xi = 5.7 * sd, xo = 9.9 * sd, xm = (xi + xo) / 2, h = d.h, r = d.r, z0 = d.z0;
      const frenteZ = zf(xi);
      if (z0 > frenteZ - 0.3) continue;
      let z1 = z0 + 3.9, cut = false;
      if (z1 > frenteZ - 0.05) { z1 = frenteZ - 0.05; cut = true; }
      const W = esc === 'noche' ? '#526179' : d.wall, c = [xm, h / 2, (z0 + z1) / 2];
      solid([[[[xi, 0, z0], [xo, 0, z0], [xo, h, z0], [xm, h + r, z0], [xi, h, z0]], W], [[[xi, 0, z1], [xo, 0, z1], [xo, h, z1], [xm, h + r, z1], [xi, h, z1]], W],
        [[[xi, 0, z0], [xi, 0, z1], [xi, h, z1], [xi, h, z0]], mix(W, 0.85)], [[[xo, 0, z0], [xo, 0, z1], [xo, h, z1], [xo, h, z0]], W]], c, '#3A2A1C', 1.2);
      const dz = z0 - 0.02;
      poly([[xm - 0.45, 0, dz], [xm + 0.45, 0, dz], [xm + 0.45, 2, dz], [xm - 0.45, 2, dz]], '#5B3A22', '#2E1E12', 1.5);
      const wx = xi + sd * 0.55;
      poly([[wx, 1.2, dz], [wx + sd * 0.9, 1.2, dz], [wx + sd * 0.9, 2.1, dz], [wx, 2.1, dz]], VENTANA, '#F3EBDD', 2);
      poly([[xm - 0.25, h + 0.25, dz], [xm + 0.25, h + 0.25, dz], [xm + 0.25, h + 0.7, dz], [xm - 0.25, h + 0.7, dz]], VENTANA, '#F3EBDD', 1.5);
      if (esc === 'barrio') {
        poly([[wx - sd * 0.12, 2.23, dz], [wx + sd * 1.02, 2.23, dz], [wx + sd * 1.12, 2.01, dz - 0.42], [wx - sd * 0.22, 2.01, dz - 0.42]], '#CD6946', '#754330', 1.5);
      }
      const xw = xi - sd * 0.02;
      for (const zc of [z0 + 1.0, z0 + 2.6]) if (zc + 0.9 < z1) poly([[xw, 1.2, zc], [xw, 1.2, zc + 0.9], [xw, 2.1, zc + 0.9], [xw, 2.1, zc]], VENTANA, '#F3EBDD', 2);
      const zr0 = z0 - 0.3, zr1 = cut ? z1 : z1 + 0.3, oh = 0.35;
      for (const xe of [xi - sd * oh, xo + sd * oh]) {
        const f = [[xm, h + r, zr0], [xm, h + r, zr1], [xe, h - 0.2, zr1], [xe, h - 0.2, zr0]];
        let n = cross(sub(f[1], f[0]), sub(f[2], f[0])); if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
        const fc = [xm * 0.5 + xe * 0.5, h + r / 2, (zr0 + zr1) / 2];
        if (dot(n, sub(CAMV, fc)) <= 0) continue;
        poly(f, mix(d.roof, 0.62 + 0.5 * Math.max(0, dot(nrm(n), LIGHT))), '#2A1A10', 1.5);
        if (d.cal) { for (let i = 1; i < 8; i++) { const zz = zr0 + ((zr1 - zr0) * i) / 8; line3([[xm, h + r, zz], [xe, h - 0.2, zz]], mix(d.roof, 0.55), 1.5); } }
        else { for (let i = 1; i < 5; i++) { const u = i / 5; line3([[xm + (xe - xm) * u, h + r - (r + 0.2) * u, zr0], [xm + (xe - xm) * u, h + r - (r + 0.2) * u, zr1]], mix(d.roof, 0.6), 2); } }
      }
      if (cut) {
        const zc = z1 - 0.12, ps = [];
        for (let i = 0; i <= 12; i++) { const u = i / 12, x = xi - sd * 0.4 + (xo - xi + sd * 0.8) * u; ps.push([x, (h + r * 0.7) * (0.55 + 0.35 * Math.sin(u * 9 + t * 8)), zc]); }
        ps.push([xo + sd * 0.4, 0, zc], [xi - sd * 0.4, 0, zc]);
        poly(ps, '#4A2B14', '#C9A77C', 4);
        const cols = [W, d.roof, '#B5653A', '#7A4E2D', W, d.roof, '#B5653A', d.roof];
        for (let k2 = 0; k2 < 8; k2++) {
          const u = frac(k2 / 8 + t / 1.2), sx0 = xi + sd * (0.4 + 3.4 * frac(k2 * 0.618)), hh0 = h * 0.7 + r * frac(k2 * 0.37);
          const p = [sx0 - sd * 1.6 * u, hh0 + 3.2 * u - 3.6 * u * u, zc - 1.4 * u];
          if (p[1] < 0) continue;
          const cc = P(p[0], p[1], p[2]), kk = K(p[0], p[1], p[2]), w = (k2 % 4 === 3 ? 0.8 : 0.45) * kk, hh = (k2 % 4 === 3 ? 0.1 : 0.2) * kk, a = (k2 % 2 ? 1 : -1) * 6.28 * u + k2;
          const corners = [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]].map(([qx, qy]) => [cc[0] + qx * Math.cos(a) - qy * Math.sin(a), cc[1] + qx * Math.sin(a) + qy * Math.cos(a)]);
          add(dPts(corners, true), cols[k2], '#2A1A10', 2);
        }
        for (let k3 = 0; k3 < 4; k3++) {
          const u = frac(k3 / 4 + t / 1.5), p = P(xm + sd * (k3 - 1.5) * 0.8, h + 0.5 + 1.5 * u, zc - 0.3), kk = K(xm, h, zc) * (0.4 + 0.6 * u);
          add(dEll(p[0], p[1], kk, kk), '#A08870', null, 0, 0.45 * (1 - u));
        }
      }
    }
    // ---------- postes de luz ----------
    for (const sx of [-5, 5]) for (let j = 0; j < 2; j++) {
      const z = wrap(-6 + j * 9 + (sx > 0 ? 4 : 0) + avance, -6, 12);
      if (z > zf(sx) - 0.4) continue;
      const a = P(sx, 0, z), b = P(sx, 4.4, z), k = K(sx, 0, z), cc = P(sx - 0.8 * Math.sign(sx), 4.3, z);
      add(dPts([a, b]), null, '#4A4640', k * 0.14); add(dPts([b, cc]), null, '#4A4640', k * 0.08);
      if (esc === 'noche') {
        line3([[sx, 0.7, z], [sx, 1.08, z]], '#FDE095', 8);
        line3([[sx, 1.18, z], [sx, 1.36, z]], '#A7CACB', 7);
      }
      add(dEll(cc[0], cc[1], k * 0.18, k * 0.09), '#F7E3A1', '#4A4640', 2);
    }

    // ---------- obstáculos ----------
    const obs = est.obstaculos.filter((o) => o.z > -6.5 && o.z < zf(o.x) - 0.6).slice().sort((a, b) => b.z - a.z);
    const etiquetas = [];
    const dibujarObs = (o) => {
      const ox = o.x;
      if (o.kind === 'barrera') {
        const bz = o.z;
        box(ox - 1.45, ox - 1.22, 0, 2.35, bz, bz + 0.25, '#D9D2C5', '#2A2A2A'); box(ox + 1.22, ox + 1.45, 0, 2.35, bz, bz + 0.25, '#D9D2C5', '#2A2A2A');
        box(ox - 1.6, ox + 1.6, 2.02, 2.37, bz - 0.02, bz + 0.27, '#D98128', '#402D21');
        for (let i = 0; i < 6; i++) { const x0 = ox - 1.45 + i * 0.5; poly([[x0, 2.04, bz - 0.03], [x0 + 0.25, 2.04, bz - 0.03], [x0 + 0.37, 2.35, bz - 0.03], [x0 + 0.12, 2.35, bz - 0.03]], '#F3EBDD'); }
      } else if (o.kind === 'tronco') {
        const tz = o.z, r = 0.3, n = 10;
        const ring = (x) => Array.from({ length: n }, (_, i) => [x, r + r * Math.sin((i * 2 * Math.PI) / n), tz + r * Math.cos((i * 2 * Math.PI) / n)]);
        const A = ring(ox - 1.3), B = ring(ox + 1.3), faces = [];
        for (let i = 0; i < n; i++) faces.push([[A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]], '#7A4E2D']);
        faces.push([A, '#C9935C'], [B, '#C9935C']);
        solid(faces, [ox, r, tz], '#2E1B0C', 2);
        line3([[ox - 0.92, 0.47, tz - 0.2], [ox - 0.4, 0.50, tz - 0.18], [ox + 0.72, 0.46, tz - 0.22]], '#CB9761', 3);
        line3([[ox + 0.55, 0.46, tz], [ox + 0.82, 0.72, tz + 0.12]], '#66452C', 7);
      } else if (o.kind === 'auto') {
        // auto varado y embarrado
        const z = o.z;
        box(ox - 1.0, ox + 1.0, 0.25, 0.95, z, z + 2.4, '#B83A2E', '#2A1A10');
        box(ox - 0.82, ox + 0.82, 0.95, 1.55, z + 0.55, z + 1.85, '#B83A2E', '#2A1A10');
        poly([[ox - 0.7, 1.02, z + 0.53], [ox + 0.7, 1.02, z + 0.53], [ox + 0.62, 1.48, z + 0.53], [ox - 0.62, 1.48, z + 0.53]], '#2F3F4C', '#F3EBDD', 1.5);
        poly([[ox - 1.0, 0.25, z - 0.01], [ox + 1.0, 0.25, z - 0.01], [ox + 1.0, 0.52, z - 0.01], [ox - 1.0, 0.52, z - 0.01]], '#5A3A1E', null, 0, 0.85);
        poly([[ox - 0.95, 0.6, z - 0.02], [ox - 0.68, 0.6, z - 0.02], [ox - 0.68, 0.76, z - 0.02], [ox - 0.95, 0.76, z - 0.02]], '#FFE9A8');
        poly([[ox + 0.68, 0.6, z - 0.02], [ox + 0.95, 0.6, z - 0.02], [ox + 0.95, 0.76, z - 0.02], [ox + 0.68, 0.76, z - 0.02]], '#FFE9A8');
        box(ox - 0.53, ox + 0.53, 1.55, 1.69, z + 0.83, z + 1.12, '#E7B03C', '#4A3B28');
        line3([[ox - 0.42, 0.69, z - 0.04], [ox + 0.42, 0.69, z - 0.04]], '#272F35', 5);
        for (const wx of [ox - 1.02, ox + 1.02]) for (const wzz of [z + 0.45, z + 1.95]) { const c = P(wx, 0.25, wzz), k = K(wx, 0.25, wzz); add(dEll(c[0], c[1], k * 0.1, k * 0.24), '#151210', '#000', 1); }
      } else if (o.kind === 'poste') {
        // poste de luz caído atravesado en el carril
        const tz = o.z, r = 0.17, n = 10;
        const ring = (x) => Array.from({ length: n }, (_, i) => [x, r + r * Math.sin((i * 2 * Math.PI) / n), tz + r * Math.cos((i * 2 * Math.PI) / n)]);
        const A = ring(ox - 1.45), B = ring(ox + 1.45), faces = [];
        for (let i = 0; i < n; i++) faces.push([[A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]], '#9A9C9E']);
        faces.push([A, '#C9CBCD'], [B, '#C9CBCD']);
        solid(faces, [ox, r, tz], '#2A2A2A', 2);
        for (const dx of [-0.9, -0.7, 0.8]) line3([[ox + dx, 0.1, tz - r], [ox + dx, 0.34, tz], [ox + dx, 0.2, tz + r]], '#F6C54F', 5);
        const lp = P(ox + 1.6, 0.25, tz), lk = K(ox + 1.6, 0.25, tz);
        add(dEll(lp[0], lp[1], lk * 0.22, lk * 0.14), '#F7E3A1', '#4A4640', 2);
        line3([[ox - 1.45, 0.3, tz], [ox - 2.1, 0.02, tz + 0.5]], '#1A1A1A', 2);
      } else if (o.kind === 'charco') {
        const ps = []; for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; ps.push([ox + Math.cos(a) * 1.25 * (1 + 0.12 * Math.sin(i * 2.3)), 0.01, o.z + Math.sin(a) * 0.75]); }
        poly(ps, '#4A2E17', '#2A180B', 2, 0.95);
        const rp = []; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; rp.push([ox + Math.cos(a) * 0.6, 0.02, o.z + Math.sin(a) * 0.35]); }
        poly(rp, null, '#CDA783', 3, 0.9);
        line3([[ox - 0.82, 0.03, o.z], [ox - 0.65, 0.03, o.z - 0.18], [ox - 0.3, 0.03, o.z - 0.22]], '#C3CCCC', 3);
      } else if (o.kind === 'cables') {
        // cables de luz caídos con chispas: hay que deslizarse
        const cz = o.z;
        for (const sx of [-1, 1]) line3([[ox + sx * 1.55, 0, cz], [ox + sx * 1.55, 2.65, cz]], '#2E2A26', 6);
        for (const dh of [0, 0.15]) line3(Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return [ox + u * 1.55, 2.40 + dh - 0.38 * (1 - u * u), cz]; }), dh ? '#ADB5B6' : '#201E26', dh ? 2 : 5);
        for (const sxp of [-0.6, 0.7]) {
          const sp = P(ox + sxp, 2.09, cz), kk = K(ox + sxp, 2.09, cz), s = kk * (0.25 + 0.1 * Math.sin(t * 30 + sxp));
          add(dEll(sp[0], sp[1], kk * 0.13, kk * 0.13), '#FFE27A', '#F2A93B', 2);
          add(`M${(sp[0] - s).toFixed(0)} ${(sp[1] - s * 0.7).toFixed(0)}L${(sp[0] + s).toFixed(0)} ${(sp[1] + s * 0.7).toFixed(0)}M${(sp[0] + s).toFixed(0)} ${(sp[1] - s * 0.7).toFixed(0)}L${(sp[0] - s).toFixed(0)} ${(sp[1] + s * 0.7).toFixed(0)}`, null, '#FFE27A', 2.5);
        }
      } else {
        const sh = PRE.rockShape, n = 7, faces = [];
        const v = (p) => [ox + p[0], p[1], o.z + p[2]];
        for (let a = 0; a < 2; a++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push([[v(sh[a][i]), v(sh[a][j]), v(sh[a + 1][j]), v(sh[a + 1][i])], '#657580']); }
        faces.push([sh[2].map(v), '#A4AFAC']);
        solid(faces, [ox, 0.5, o.z], '#2A231E', 2.5);
      }
      if ((est.etiquetas || o.etiqueta) && o.z < 3.4 && o.z > -4) { const p = P(ox, o.kind === 'cables' || o.kind === 'barrera' ? 2.65 : 1.7, o.z); etiquetas.push({ x: p[0], y: p[1], text: ETIQUETAS[o.kind] }); }
    };
    for (const o of obs) if (o.z >= PZ) dibujarObs(o);
    L = front;
    for (const o of obs) if (o.z < PZ) dibujarObs(o);
    const lluvia = PRE.rain.map(([x, y, l]) =>
      `M${Math.round(x)} ${Math.round((y + t * 760) % 760 - 20)}l${Math.round(-l * 0.3)} ${Math.round(l)}`).join('');
    add(lluvia, null, '#DCE6EE', 1.5, 0.32);

    // ---------- pintar ----------
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#8C7556';
    ctx.fillRect(0, 0, 1280, 720);
    this._pintar(back);

    // animales que te siguen (máx. 3 visibles)
    const j = est.jugador;
    for (let i = 0; i < est.seguidores; i++) {
      const x = j.x + (i % 2 ? 0.55 : -0.55), z = PZ + 1.15 + i * 0.95;
      if (z > zf(x) - 0.4) continue;
      const g = P(x, 0, z), k = K(x, 0, z);
      this._sombra(g[0], g[1], k * 0.45, k * 0.14);
      dibujarSprite(ctx, est.rescatados?.[i] || (i % 3 === 1 ? 'gato' : 'perro'), g[0], g[1], (k * 0.82) / 58, false, j.quieto ? t : j.runT + i, !j.quieto);
      if (i === est.seguidores - 1 && est.extra > 0) this._burbuja(g[0], g[1] - k * 0.95, '+' + est.extra);
    }

    // objetos detrás del personaje
    const items = est.items.filter((it) => it.z > -6.5 && it.z < zf(it.x) - 0.6);
    for (const it of items) if (it.z >= PZ) this._item(it, t);

    // personaje
    const base = P(j.x, 0, PZ), pk = K(j.x, 0, PZ), sc = (pk * 2.1) / 250;
    const ph = (2 * Math.PI * j.runT) / 0.5;
    const enSalto = j.saltoP >= 0 && j.saltoP <= 1;
    const lift = enSalto ? Math.sin(Math.PI * j.saltoP) * 75 : 0;
    const sw = j.golpe ? 0.2 : j.quieto ? 0 : Math.sin(ph);
    const shK = 1 - (lift / 75) * 0.35;
    this._sombra(base[0], base[1], 62 * sc * shK, 17 * sc * shK, 0.32);
    if (j.duck > 0.02) {
      ctx.save();
      ctx.translate(base[0], base[1]);
      ctx.scale(sc * j.duck, sc * j.duck);
      ctx.fillStyle = '#69442D';
      ctx.beginPath();
      ctx.moveTo(14, -1); ctx.quadraticCurveTo(30, -13, 77, -16);
      ctx.quadraticCurveTo(43, -4, 18, 3); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const u = frac(t * 3 + i / 4);
        ctx.beginPath(); ctx.ellipse(29 + 49 * u, -4 - 42 * u * (1 - u) - i * 2, 6 - 3 * u, 3, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // parpadeo mientras es invulnerable
    if (!(j.invulnerable && Math.floor(t * 12) % 2 === 0)) {
      if (j.golpe) { // halo rojo: golpe legible además del parpadeo (ctx.filter es muy caro por frame)
        const cy = base[1] - (lift + 150) * sc, r = 190 * sc;
        const g = ctx.createRadialGradient(base[0], cy, r * 0.2, base[0], cy, r);
        g.addColorStop(0, 'rgba(255,90,70,0.55)'); g.addColorStop(1, 'rgba(255,90,70,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(base[0], cy, r, 0, Math.PI * 2); ctx.fill();
      }
      dibujarPersonaje(ctx, base[0], base[1], { ...j, sc, sw, lift });
    }
    if (est.frenado) {
      // salpicadura de lodo en las botas
      ctx.fillStyle = '#4A2E17';
      for (const [dx, dy, r] of [[-34, -6, 9], [30, -10, 8], [-50, -22, 6], [46, -26, 6], [-14, -36, 4.5], [16, -40, 4.5]]) {
        ctx.beginPath(); ctx.ellipse(base[0] + dx * sc * 1.6, base[1] + dy * sc * 1.6, r * sc * 1.6, r * sc * 1.1, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // objetos delante del personaje
    for (const it of items) if (it.z < PZ) this._item(it, t);

    this._pintar(front);

    if (esc === 'carretera') {
      // atardecer
      ctx.fillStyle = this.atardecer;
      ctx.fillRect(0, 0, 1280, 720);
    } else if (esc === 'noche') {
      this._oscuridad(base[0], base[1] - 70, est.linterna, t);
    }

    for (const e of etiquetas) this._etiqueta(e.x, e.y, e.text);
    if (est.radio) this._alertasRadio(est.obstaculos);

    ctx.fillStyle = this.vineta;
    ctx.fillRect(0, 0, 1280, 720);
    if (est.alarma > 0) {
      ctx.globalAlpha = est.alarma;
      ctx.fillStyle = this.roja;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.globalAlpha = 1;
    }
  }

  _pintar(lista) {
    const ctx = this.ctx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of lista) {
      const path = new Path2D(s.d);
      ctx.globalAlpha = s.o;
      if (s.f) {
        if (s.f === 'LODO') {
          if (this._lodoClave !== this.lodoAlto) { // el degradado solo cambia si cambia la altura
            const g = ctx.createLinearGradient(0, -60, 0, this.lodoAlto);
            g.addColorStop(0, '#140A04'); g.addColorStop(0.55, '#3A2210'); g.addColorStop(1, '#6B4325');
            this._lodo = g; this._lodoClave = this.lodoAlto;
          }
          ctx.fillStyle = this._lodo;
        } else ctx.fillStyle = s.f;
        ctx.fill(path);
      }
      if (s.s && s.w > 0) {
        ctx.strokeStyle = s.s;
        ctx.lineWidth = s.w;
        if (s.da) { ctx.setLineDash(s.da); ctx.lineDashOffset = s.dof; }
        ctx.stroke(path);
        if (s.da) ctx.setLineDash([]);
      }
    }
    ctx.globalAlpha = 1;
  }

  _sombra(x, y, rx, ry, o = 0.28) {
    const ctx = this.ctx;
    ctx.globalAlpha = o;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  _item(it, t) {
    const ctx = this.ctx;
    const g = P(it.x, 0, it.z), k = K(it.x, 0, it.z);
    const esKit = it.kind === 'botiquin';
    const color = esKit ? '#4ADE80' : '#F2A93B';
    ctx.globalAlpha = 0.45; ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(g[0], g[1], k * 0.62, k * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(g[0], g[1], k * 0.85, k * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    const c = P(it.x, esKit ? 0.45 + 0.08 * Math.sin(it.z * 3) : 0, it.z);
    dibujarSprite(ctx, it.kind, c[0], c[1], esKit ? (k * 0.7) / 60 : (k * 0.88) / 60, false, t + it.x);
    if (!esKit) {
      ctx.fillStyle = '#F2A93B'; ctx.strokeStyle = '#2A1D10'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(c[0], c[1] - k * 1.05, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2A1D10'; ctx.font = '700 19px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', c[0], c[1] - k * 1.05 + 7);
    }
  }

  /** Radio: avisa con anticipación los obstáculos que todavía no se ven, con el gesto que piden. */
  _alertasRadio(obstaculos) {
    const ctx = this.ctx;
    const GESTO = { roca: '↔', auto: '↔', charco: '↔', tronco: '↑', poste: '↑', barrera: '↓', cables: '↓' };
    for (const o of obstaculos) {
      if (o.z > -2.5 || o.z < -8) continue;
      const x = P(o.x, 0, -4.5)[0];
      const a = 0.55 + 0.45 * Math.sin(this._tRadio = (this._tRadio || 0) + 0.02);
      ctx.globalAlpha = Math.max(0.6, a);
      ctx.fillStyle = '#F2A93B'; ctx.strokeStyle = '#2A1D10'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x - 26, 642, 52, 52, 12); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#1A120C'; ctx.font = '700 30px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(GESTO[o.kind] || '!', x, 679);
    }
  }

  _burbuja(x, y, texto) {
    const ctx = this.ctx;
    ctx.fillStyle = '#FFF8EE'; ctx.strokeStyle = '#2A1D10'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x - 24, y - 20, 48, 26, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2A1D10'; ctx.font = '700 16px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(texto, x, y - 2);
  }

  _etiqueta(x, y, texto) {
    const ctx = this.ctx;
    ctx.font = '700 13px Inter, sans-serif';
    const w = ctx.measureText(texto).width + 20;
    ctx.fillStyle = '#FFF8EE'; ctx.strokeStyle = '#2A1D10'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 30, w, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2A1D10'; ctx.textAlign = 'center';
    ctx.fillText(texto, x, y - 12);
  }
}
