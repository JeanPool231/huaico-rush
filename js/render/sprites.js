// Huaico Rush · personajes dibujados con Path2D (mismos trazos que los diseños).
// Cada parte: { d: path SVG, f: relleno, s: borde, w: grosor, o: opacidad }.
// El origen (0, 0) de cada sprite está en los pies.

const ell = (cx, cy, rx, ry = rx) =>
  `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

// ---------- Personaje (casaca amarilla, botas verdes) ----------
const HERO = {
  muslo: [
    { d: 'M-14 0 Q0 -10 14 0 L10 40 Q0 50 -10 40 Z', f: '#34496E', s: '#192B38', w: 4 },
  ],
  bota: [
    { d: 'M-10 -3 H10 L9 27 Q12 30 18 31 Q25 35 22 42 H-12 L-13 26 Z', f: '#327557', s: '#162F29', w: 4 },
    { d: 'M-10 2 H10', s: '#79B98B', w: 6 },
    { d: 'M-10 39 H21', s: '#193B32', w: 5 },
  ],
  manga: [
    { d: 'M-10 0 Q0 -11 11 0 L9 30 Q1 37 -8 30 Z', f: '#EDA92F', s: '#674313', w: 3 },
    { d: 'M-8 20 H9', s: '#FFDF88', w: 5 },
  ],
  antebrazo: [
    { d: 'M-8 0 H8 L7 24 H-7 Z', f: '#F8C747', s: '#674313', w: 3 },
    { d: ell(0, 28, 8, 9), f: '#C68A5C', s: '#6B3F22', w: 3 },
  ],
  mochila: [
    { d: 'M-43 -178 Q-54 -182 -56 -163 L-58 -128 Q-58 -113 -46 -112 L-29 -112 L-25 -171 Z', f: '#285961', s: '#142F36', w: 4 },
    { d: 'M-57 -145 L-40 -142 L-43 -123 L-56 -125 Z', f: '#397D7A', s: '#142F36', w: 3 },
    { d: 'M-51 -168 L-36 -165', s: '#EEAA46', w: 5 },
  ],
  torso: [
    { d: 'M-13 -189 Q-35 -187 -40 -174 L-35 -152 L-39 -119 Q-43 -110 -37 -105 Q1 -95 38 -108 L34 -130 L36 -165 Q38 -181 18 -186 Z', f: '#F6C344', s: '#684719', w: 4 },
    { d: 'M14 -185 Q30 -178 28 -162 L23 -138 L30 -113 Q13 -107 -13 -104 Q15 -100 37 -109 L33 -132 L36 -165 Q37 -180 17 -185 Z', f: '#DA9225' },
    { d: 'M-37 -136 Q-3 -126 33 -137', s: '#F5F0C8', w: 7 },
    { d: 'M-4 -181 Q1 -153 2 -105 M-27 -118 L-18 -123 M24 -121 L15 -117', s: '#966B26', w: 3 },
    { d: 'M-26 -183 Q-18 -174 -20 -145 M21 -183 L24 -154', s: '#31484A', w: 7 },
    { d: 'M-26 -190 Q-19 -202 7 -198 Q24 -200 31 -188 L13 -178 L-2 -183 L-13 -177 Z', f: '#E8AA2E', s: '#805621', w: 3 },
  ],
  cabeza: [
    { d: ell(-36, -224, 7, 10), f: '#B8784C', s: '#6B3F22', w: 3 },
    { d: ell(36, -224, 7, 10), f: '#B8784C', s: '#6B3F22', w: 3 },
    { d: ell(0, -226, 36, 38), f: '#C68A5C', s: '#6B3F22', w: 3.5 },
    { d: 'M-37 -230 Q-45 -248 -35 -263 L-43 -264 L-23 -275 L-27 -281 Q-12 -282 0 -277 Q19 -282 33 -269 L41 -272 L36 -261 Q48 -246 36 -228 L30 -244 Q14 -241 6 -252 Q-4 -241 -22 -245 Z', f: '#30231F', s: '#201916', w: 3 },
    { d: 'M-29 -263 Q-12 -275 4 -269', s: '#584034', w: 4 },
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
const patasPerro = [
  { d: 'M0 0 L-3 9 L-7 17 L-12 17', s: '#543824', w: 7 },
  { d: 'M-8 16 L-12 17', s: '#E9CA9B', w: 4 },
];
const colaPerro = [
  { d: 'M20 -26 Q33 -27 40 -43 Q44 -36 39 -26 Q32 -18 20 -18 Z', f: '#B77940', s: '#503424', w: 3 },
];
const cuerpoPerro = [
  { d: 'M-28 -35 Q-23 -45 -14 -42 L-10 -32 Q5 -34 20 -30 Q32 -25 22 -14 Q6 -7 -13 -16 L-23 -27 Z', f: '#D49450', s: '#503424', w: 3 },
  { d: 'M-6 -30 Q7 -36 18 -28 Q14 -18 3 -20 Z', f: '#94562D' },
  { d: 'M-37 -44 Q-28 -58 -17 -48 Q-12 -45 -15 -33 Q-25 -26 -39 -32 L-45 -37 L-44 -42 Z', f: '#E5AB68', s: '#503424', w: 3 },
  { d: 'M-22 -50 Q-10 -56 -11 -38 Q-13 -29 -18 -33 Z', f: '#7C4932', s: '#503424', w: 2 },
  { d: ell(-43,-40,4,3), f: '#242826' }, { d: ell(-31,-43,2.5), f: '#242826' },
  { d: 'M-25 -30 L-15 -34', s: '#387674', w: 4 },
];
const patasGato = [{ d: 'M0 0 L2 9 L-2 16 L-5 16', s: '#8A502F', w: 5 }];
const cuerpoGato = [
  { d: 'M10 -20 Q26 -17 26 -38 Q26 -51 33 -49', s: '#663D2C', w: 8 },
  { d: 'M10 -20 Q26 -17 26 -38 Q26 -51 33 -49', s: '#DD8B4A', w: 4 },
  { d: 'M-13 -29 Q3 -36 14 -25 Q20 -13 11 -11 L-10 -13 Q-20 -16 -13 -29 Z', f: '#E69A53', s: '#663D2C', w: 3 },
  { d: 'M1 -29 L4 -22 M8 -28 L11 -22', s: '#9B5836', w: 3 },
];
const cabezaGato = [
  { d: 'M-27 -35 L-29 -50 L-18 -44 L-10 -45 L-2 -54 L-3 -36 Q-1 -24 -14 -24 Q-25 -23 -27 -35 Z', f: '#EDAE70', s: '#663D2C', w: 3 },
  { d: 'M-26 -46 L-22 -42 L-25 -40 Z M-7 -43 L-4 -49 L-5 -40 Z', f: '#BB6E68' },
  { d: 'M-23 -36 L-20 -35 M-12 -36 L-9 -37', s: '#292A28', w: 3 },
  { d: 'M-20 -31 L-16 -31 L-18 -28 Z', f: '#75403A' },
  { d: 'M-22 -30 L-33 -31 M-22 -28 L-32 -26 M-12 -30 L-3 -32 M-12 -28 L-2 -27', s: '#663D2C', w: 1.5 },
];

// ---------- Botiquín (caja verde con cruz blanca, 60 de ancho) ----------
const BOTIQUIN = [
  { d: 'M-12 -43 V-52 Q-12 -57 -7 -57 H7 Q12 -57 12 -52 V-43', s: '#14301F', w: 4 },
  { d: 'M-23 -44 H23 Q30 -44 30 -37 V-7 Q30 0 23 0 H-23 Q-30 0 -30 -7 V-37 Q-30 -44 -23 -44 Z', f: '#2E9E5B', s: '#14301F', w: 3.5 },
  { d: 'M-24 -39 H24', s: '#74D19C', w: 4 },
  { d: 'M-6 -37 H6 V-28 H15 V-16 H6 V-7 H-6 V-16 H-15 V-28 H-6 Z', f: '#FFFFFF', s: '#14301F', w: 2 },
];

// Path2D se crea una sola vez por parte
function preparar(lista) {
  for (const p of lista) p.path = new Path2D(p.d);
}
Object.values(HERO).forEach(preparar);
[patasPerro, cuerpoPerro, colaPerro, patasGato, cuerpoGato, cabezaGato, BOTIQUIN].forEach(preparar);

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

const rad = Math.PI / 180;
const mezcla = (a, b, u) => a + (b - a) * u;

// Cada tramo parte de su articulación y apunta hacia abajo en reposo.
function corredor(pintar, { sw = 0, duck = 0, saltoP = -1, inclinacion = 0, casco, brazosArriba, golpe }) {
  const enSalto = saltoP >= 0;
  const vuelo = enSalto ? Math.sin(Math.PI * saltoP) : 0;
  const flexion = enSalto ? Math.max(0, 1 - Math.abs(saltoP - 0.10) * 8, 1 - Math.abs(saltoP - 0.90) * 8) : 0;
  const paso = enSalto ? 0 : sw * (1 - duck);
  const cadera = mezcla(-94 + flexion * 22 + Math.abs(paso) * 4, -23, duck);
  const giro = mezcla(inclinacion * 13 + (golpe ? -12 : 0) - flexion * 9, 68, duck);
  const seno = Math.sin(giro * rad), coseno = Math.cos(giro * rad);
  function tramo(partes, x, y, finX, finY, largo) {
    const dx = finX - x, dy = finY - y;
    pintar(partes, x, y, Math.atan2(-dx, dy) / rad, 1, Math.hypot(dx, dy) / largo);
  }
  function pierna(lado) {
    const zancada = paso * lado, alza = Math.max(0, zancada);
    const rodillaX = mezcla(lado * (22 + 18 * flexion) + 18 * zancada - 28 * vuelo, lado < 0 ? -63 : 40, duck);
    const rodillaY = mezcla(cadera + 45 - 22 * alza - 30 * vuelo, lado < 0 ? -16 : -46, duck);
    const pieX = mezcla(lado * 20 + 30 * zancada + lado * 15 * vuelo, lado < 0 ? -105 : 20, duck);
    const pieY = -3 - (1 - duck) * (30 * alza + 42 * vuelo);
    tramo(HERO.muslo, lado * 15, cadera, rodillaX, rodillaY, 40);
    tramo(HERO.bota, rodillaX, rodillaY, pieX, pieY, 42);
  }
  function brazo(lado) {
    const hombroX = lado * 32 * coseno + 62 * seno;
    const hombroY = cadera + lado * 32 * seno - 62 * coseno;
    const balance = -paso * lado;
    const angulo = brazosArriba ? lado * -142 : lado * -22 + balance * 40 + vuelo * lado * 35 + duck * 38;
    const codoX = hombroX - Math.sin(angulo * rad) * 34;
    const codoY = hombroY + Math.cos(angulo * rad) * 34;
    pintar(HERO.manga, hombroX, hombroY, angulo);
    pintar(HERO.antebrazo, codoX, codoY, brazosArriba ? lado * -168 : angulo + 56 + balance * 35);
  }
  pierna(1);
  pierna(-1);
  const x = -106 * seno, y = cadera + 106 * coseno;
  pintar(HERO.mochila, x, y, giro);
  pintar(HERO.torso, x, y, giro);
  // los dos brazos van delante del torso: el izquierdo quedaba tapado por la mochila
  brazo(-1);
  brazo(1);
  // La cabeza sigue el cuello y conserva la mirada al frente al deslizarse.
  const cuelloX = 86 * seno, cuelloY = cadera - 86 * coseno;
  const cabeza = giro * 0.32;
  const hx = cuelloX - 192 * Math.sin(cabeza * rad), hy = cuelloY + 192 * Math.cos(cabeza * rad);
  pintar(HERO.cabeza, hx, hy, cabeza);
  if (casco) pintar(HERO.casco, hx, hy, cabeza);
}

function pintarCanvas(ctx, partes, x, y, giro = 0, sx = 1, sy = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro * rad);
  ctx.scale(sx, sy);
  dibujarPartes(ctx, partes);
  ctx.restore();
}

export function dibujarPersonaje(ctx, x, y, pose) {
  ctx.save();
  ctx.translate(x, y - (pose.lift || 0) * pose.sc);
  // squash al despegar y al aterrizar, stretch en el aire (anclado en los pies)
  const s = pose.saltoP ?? -1, enSalto = s >= 0 && s <= 1;
  const aplasta = enSalto ? Math.max(0, 1 - Math.abs(s - 0.04) * 12, 1 - Math.abs(s - 0.97) * 12) : 0;
  const estira = enSalto ? Math.sin(Math.PI * s) * (1 - aplasta) : 0;
  ctx.scale(pose.sc * (1 + 0.1 * aplasta - 0.04 * estira), pose.sc * (1 - 0.14 * aplasta + 0.06 * estira));
  corredor((...args) => pintarCanvas(ctx, ...args), pose);
  ctx.restore();
}

const svgPartes = (partes) => partes.map((p) =>
  `<path d="${p.d}" fill="${p.f || 'none'}"${p.s ? ` stroke="${p.s}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${p.o != null ? ` opacity="${p.o}"` : ''}/>`).join('');

function enSVG(dibujar) {
  let svg = '';
  dibujar((partes, x, y, giro = 0, sx = 1, sy = 1) => {
    svg += `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${sx} ${sy})">${svgPartes(partes)}</g>`;
  });
  return svg;
}

export const personajeSVG = (pose = {}) => enSVG((pintar) => corredor(pintar, pose));

function animal(pintar, tipo, t, corre) {
  const perro = tipo === 'perro';
  const paso = corre ? Math.sin(t * (perro ? 12 : 19)) : 0;
  const rebote = -Math.abs(paso) * (perro ? 6 : 2);
  for (const lado of [-1, 1]) {
    for (const pie of [-1, 1]) {
      pintar(perro ? patasPerro : patasGato, lado * (perro ? 15 : 10) + pie * 3, rebote - 16,
        lado * paso * (perro ? 34 : 19) + pie * 12);
    }
  }
  if (perro) {
    const angulo = Math.sin(t * 9) * 21;
    pintar(colaPerro, 20 - 20 * Math.cos(angulo * rad) - 23 * Math.sin(angulo * rad),
      rebote - 23 - 20 * Math.sin(angulo * rad) + 23 * Math.cos(angulo * rad), angulo);
    pintar(cuerpoPerro, 0, rebote);
  } else {
    pintar(cuerpoGato, 0, rebote);
    pintar(cabezaGato, 0, rebote, corre ? paso * 3 : Math.sin(t * 2.3) * 7);
  }
}
export const perroSVG = (t = 0, corre = false) => enSVG((p) => animal(p, 'perro', t, corre));
export const gatoSVG = (t = 0, corre = false) => enSVG((p) => animal(p, 'gato', t, corre));
export const botiquinSVG = () => svgPartes(BOTIQUIN);

export function dibujarSprite(ctx, tipo, x, y, sc, espejo = false, t = 0, corre = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(espejo ? -sc : sc, sc);
  if (tipo === 'botiquin') dibujarPartes(ctx, BOTIQUIN);
  else animal((...args) => pintarCanvas(ctx, ...args), tipo, t, corre);
  ctx.restore();
}
