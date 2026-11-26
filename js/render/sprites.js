// Huaico Rush · personajes dibujados con Path2D (mismos trazos que los diseños).
// Cada parte: { d: path SVG, f: relleno, s: borde, w: grosor, o: opacidad }.
// El origen (0, 0) de cada sprite está en los pies.

const ell = (cx, cy, rx, ry = rx) =>
  `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

// ---------- Personaje (casaca amarilla, botas verdes) ----------
const HERO = {
  piernaAtras: [
    { d: 'M14 -104 L32 -78 L40 -62', s: '#1C2638', w: 27 },
    { d: 'M14 -104 L32 -78 L40 -62', s: '#34496E', w: 21 },
    { d: 'M28 -70 L54 -62 Q60 -50 50 -44 L30 -50 Z', f: '#2F6B45', s: '#14301F', w: 3.5 },
  ],
  piernaFrente: [
    { d: 'M-15 -104 L-20 -60 L-21 -42', s: '#1C2638', w: 29 },
    { d: 'M-15 -104 L-20 -60 L-21 -42', s: '#3E5684', w: 23 },
    { d: 'M-36 -52 L-6 -52 L-4 -10 Q-4 0 -14 0 L-42 0 Q-50 0 -46 -10 L-38 -14 Z', f: '#3A7D52', s: '#14301F', w: 3.5 },
    { d: 'M-44 -6 H-6', s: '#1F4A30', w: 5 },
  ],
  brazoAtras: [
    { d: 'M-38 -168 L-58 -136 L-48 -114', s: '#7A5A0C', w: 24 },
    { d: 'M-38 -168 L-58 -136 L-48 -114', s: '#D9A21B', w: 18 },
    { d: ell(-47, -110, 10), f: '#C68A5C', s: '#6B3F22', w: 3 },
  ],
  torso: [
    { d: 'M-40 -180 Q0 -192 40 -180 L44 -112 Q0 -98 -44 -112 Z', f: '#F2C230', s: '#7A5A0C', w: 3.5 },
    { d: 'M6 -186 Q30 -182 40 -180 L44 -112 Q26 -106 6 -104 Z', f: '#D9A21B', o: 0.55 },
    { d: 'M-43 -134 Q0 -124 43 -134', s: '#DCE3E8', w: 7 },
    { d: 'M0 -186 V-104', s: '#7A5A0C', w: 3 },
    { d: 'M-24 -184 L-22 -146 M24 -184 L22 -146', s: '#3A4250', w: 7 },
    { d: 'M-32 -192 Q0 -206 32 -192 Q28 -180 0 -182 Q-28 -180 -32 -192 Z', f: '#E0AE20', s: '#7A5A0C', w: 3 },
  ],
  brazoFrente: [
    { d: 'M38 -168 L62 -146 L46 -128', s: '#7A5A0C', w: 24 },
    { d: 'M38 -168 L62 -146 L46 -128', s: '#F2C230', w: 18 },
    { d: ell(42, -126, 10), f: '#C68A5C', s: '#6B3F22', w: 3 },
  ],
  cabeza: [
    { d: ell(-36, -224, 7, 10), f: '#B8784C', s: '#6B3F22', w: 3 },
    { d: ell(36, -224, 7, 10), f: '#B8784C', s: '#6B3F22', w: 3 },
    { d: ell(0, -226, 36, 38), f: '#C68A5C', s: '#6B3F22', w: 3.5 },
    { d: 'M-37 -230 Q-44 -262 -18 -270 Q-6 -282 10 -272 Q30 -276 38 -256 Q46 -238 36 -228 Q32 -246 16 -248 Q10 -238 -2 -246 Q-14 -238 -22 -246 Q-32 -240 -37 -230 Z', f: '#22160E', s: '#120B06', w: 3 },
    { d: 'M-22 -236 L-8 -232 M22 -236 L8 -232', s: '#22160E', w: 4 },
    { d: ell(-13, -222, 8, 10), f: '#FFFFFF', s: '#3A2414', w: 2 },
    { d: ell(13, -222, 8, 10), f: '#FFFFFF', s: '#3A2414', w: 2 },
    { d: ell(-11, -220, 4.5), f: '#1A120C' },
    { d: ell(15, -220, 4.5), f: '#1A120C' },
    { d: ell(-22, -207, 6, 3.5), f: '#E07A5F', o: 0.5 },
    { d: ell(22, -207, 6, 3.5), f: '#E07A5F', o: 0.5 },
    { d: 'M-9 -204 Q0 -210 9 -204 Q8 -193 0 -192 Q-8 -193 -9 -204 Z', f: '#5A1E10', s: '#3A1208', w: 2 },
    { d: 'M40 -250 Q47 -238 41 -233 Q34 -238 40 -250 Z', f: '#8ECAE6', s: '#3D7A99', w: 2 },
  ],
  casco: [
    { d: 'M-42 -246 Q-42 -290 0 -292 Q42 -290 42 -246 Z', f: '#F2A93B', s: '#3A2414', w: 3.5 },
    { d: 'M0 -292 V-248 M-16 -288 Q-20 -268 -19 -248 M16 -288 Q20 -268 19 -248', s: '#C57A14', w: 3 },
    { d: 'M-50 -248 H50 Q52 -240 44 -238 H-44 Q-52 -240 -50 -248 Z', f: '#D98A1F', s: '#3A2414', w: 3.5 },
  ],
};

// ---------- Perro (mira a la izquierda, ~58 de alto) ----------
const PERRO = [
  { d: 'M-15 -15 L-20 -2 M-6 -14 L-3 -1 M12 -15 L16 -3 M20 -16 L27 -5', s: '#4A2E16', w: 7 },
  { d: 'M24 -27 Q38 -38 34 -52', s: '#5A3A1E', w: 10 },
  { d: 'M24 -27 Q38 -38 34 -52', s: '#C8955A', w: 5 },
  { d: ell(2, -23, 25, 13), f: '#C8955A', s: '#5A3A1E', w: 3 },
  { d: ell(10, -29, 9, 6), f: '#8A5A30', o: 0.85 },
  { d: 'M-28 -44 Q-36 -52 -30 -36 Z', f: '#6B4322', s: '#5A3A1E', w: 2.5 },
  { d: ell(-22, -39, 14, 12), f: '#C8955A', s: '#5A3A1E', w: 3 },
  { d: ell(-34, -35, 8.5, 5.5), f: '#E8C9A0', s: '#5A3A1E', w: 2.5 },
  { d: ell(-40.5, -37, 3.2, 2.5), f: '#1A120C' },
  { d: 'M-15 -50 Q-6 -58 -5 -40 Q-10 -42 -15 -50 Z', f: '#8A5A30', s: '#5A3A1E', w: 2.5 },
  { d: ell(-25, -42, 2.8), f: '#1A120C' },
];

// ---------- Gato (sentado, ~63 de alto) ----------
const GATO = [
  { d: 'M12 -8 Q34 -6 30 -28 Q28 -38 22 -36', s: '#5A3A1E', w: 9 },
  { d: 'M12 -8 Q34 -6 30 -28 Q28 -38 22 -36', s: '#E39A4C', w: 5 },
  { d: ell(0, -18, 17, 18), f: '#E39A4C', s: '#5A3A1E', w: 3 },
  { d: ell(0, -13, 9, 10), f: '#F6D3A8' },
  { d: ell(-7, -1, 5.5, 3), f: '#F6D3A8', s: '#5A3A1E', w: 2 },
  { d: ell(7, -1, 5.5, 3), f: '#F6D3A8', s: '#5A3A1E', w: 2 },
  { d: 'M-12 -48 L-13 -63 L-2 -55 Z', f: '#E39A4C', s: '#5A3A1E', w: 2.5 },
  { d: 'M12 -48 L13 -63 L2 -55 Z', f: '#E39A4C', s: '#5A3A1E', w: 2.5 },
  { d: ell(0, -43, 14), f: '#E39A4C', s: '#5A3A1E', w: 3 },
  { d: 'M-4 -56 L-3 -51 M4 -56 L3 -51', s: '#B8682A', w: 2.5 },
  { d: ell(-5, -44, 2.4, 3.2), f: '#1A120C' },
  { d: ell(5, -44, 2.4, 3.2), f: '#1A120C' },
  { d: 'M-2.5 -38 H2.5 L0 -35.5 Z', f: '#C0566A' },
  { d: 'M-6 -37 L-17 -39 M-6 -35 L-17 -34 M6 -37 L17 -39 M6 -35 L17 -34', s: '#5A3A1E', w: 1.2 },
];

// ---------- Botiquín (caja verde con cruz blanca, 60 de ancho) ----------
const BOTIQUIN = [
  { d: 'M-8 -44 V-50 Q-8 -54 -4 -54 H4 Q8 -54 8 -50 V-44', s: '#14301F', w: 4 },
  { d: 'M-23 -44 H23 Q30 -44 30 -37 V-7 Q30 0 23 0 H-23 Q-30 0 -30 -7 V-37 Q-30 -44 -23 -44 Z', f: '#2E9E5B', s: '#14301F', w: 3.5 },
  { d: 'M-6 -37 H6 V-28 H15 V-16 H6 V-7 H-6 V-16 H-15 V-28 H-6 Z', f: '#FFFFFF', s: '#14301F', w: 2 },
];

// Path2D se crea una sola vez por parte
function preparar(lista) {
  for (const p of lista) p.path = new Path2D(p.d);
}
Object.values(HERO).forEach(preparar);
[PERRO, GATO, BOTIQUIN].forEach(preparar);

export function dibujarPartes(ctx, partes) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const p of partes) {
    ctx.globalAlpha = p.o ?? 1;
    if (p.f) { ctx.fillStyle = p.f; ctx.fill(p.path); }
    if (p.s) { ctx.strokeStyle = p.s; ctx.lineWidth = p.w; ctx.stroke(p.path); }
  }
  ctx.globalAlpha = 1;
}

function conRotacion(ctx, grados, px, py, partes) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((grados * Math.PI) / 180);
  ctx.translate(-px, -py);
  dibujarPartes(ctx, partes);
  ctx.restore();
}

/**
 * Dibuja al personaje con los pies en (x, y).
 * pose: { sc, sw (balanceo -1..1), lift (salto, px de sprite), bob, duck (0..1), golpe, casco }
 */
export function dibujarPersonaje(ctx, x, y, pose) {
  const { sc, sw = 0, lift = 0, bob = 0, duck = 0, golpe = false, casco = false } = pose;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  if (golpe) {
    ctx.translate(-8, -6);
    ctx.translate(0, -60); ctx.rotate((-14 * Math.PI) / 180); ctx.translate(0, 60);
  } else {
    ctx.translate(0, -lift - bob);
    ctx.scale(1, 1 - 0.32 * duck);
  }
  conRotacion(ctx, 22 * sw, 14, -104, HERO.piernaAtras);
  conRotacion(ctx, -22 * sw, -15, -104, HERO.piernaFrente);
  conRotacion(ctx, -28 * sw, -38, -168, HERO.brazoAtras);
  dibujarPartes(ctx, HERO.torso);
  conRotacion(ctx, 28 * sw, 38, -168, HERO.brazoFrente);
  dibujarPartes(ctx, HERO.cabeza);
  if (casco) dibujarPartes(ctx, HERO.casco);
  ctx.restore();
}

// ---------- versiones SVG (para las pantallas HTML: título, escenas de entrada, refugio) ----------
const svgPartes = (partes) => partes.map((p) =>
  `<path d="${p.d}" fill="${p.f || 'none'}"${p.s ? ` stroke="${p.s}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${p.o != null ? ` opacity="${p.o}"` : ''}/>`).join('');

/** Personaje en SVG (pies en 0,0). brazosArriba: celebra / se asusta. */
export function personajeSVG({ casco = false, brazosArriba = false } = {}) {
  const brazos = brazosArriba
    ? `<g transform="rotate(150 -38 -168)">${svgPartes(HERO.brazoAtras)}</g>`
    : svgPartes(HERO.brazoAtras);
  const brazoF = brazosArriba
    ? `<g transform="rotate(-150 38 -168)">${svgPartes(HERO.brazoFrente)}</g>`
    : svgPartes(HERO.brazoFrente);
  return svgPartes(HERO.piernaAtras) + svgPartes(HERO.piernaFrente) + brazos + svgPartes(HERO.torso) + brazoF
    + svgPartes(HERO.cabeza) + (casco ? svgPartes(HERO.casco) : '');
}
export const perroSVG = () => svgPartes(PERRO);
export const gatoSVG = () => svgPartes(GATO);

/** tipo: 'perro' | 'gato' | 'botiquin'. Pies en (x, y), escala sc. */
export function dibujarSprite(ctx, tipo, x, y, sc, espejo = false) {
  const partes = tipo === 'gato' ? GATO : tipo === 'botiquin' ? BOTIQUIN : PERRO;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(espejo ? -sc : sc, sc);
  dibujarPartes(ctx, partes);
  ctx.restore();
}
