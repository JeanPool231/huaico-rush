// Huaico Rush · escenas en HTML/SVG: intro, título, escenas de entrada y refugio.
// Usan el fondo del barrio (fondo.js) y los mismos personajes del juego (sprites.js).

import { fondoSVG } from './fondo.js?v=7';
import { personajeSVG, perroSVG, gatoSVG } from '../render/sprites.js?v=7';
import { icono } from './iconos.js?v=7';
import { ARTICULO } from '../game/articulos.js?v=7';

const AVISO_ICONO = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 L22 20 H2 Z"/><path d="M12 10 V14"/><path d="M12 17.5 V17.6"/></svg>';

/** Personaje (y opcionalmente su perro) en un SVG posicionado. */
function grupoPersonaje({ left, top, ancho, alto, casco = false, brazosArriba = false, perro = true, sombra = true }) {
  return `<svg aria-hidden="true" class="abs" style="left:${left}px;top:${top}px" width="${ancho}" height="${alto}" viewBox="-200 -330 350 340">
    ${sombra ? '<ellipse cx="-30" cy="4" rx="130" ry="14" fill="#000" opacity=".35"/>' : ''}
    ${perro ? `<g transform="translate(-125 0) scale(1.3)">${perroSVG()}</g>` : ''}
    ${personajeSVG({ casco, brazosArriba })}
  </svg>`;
}

// ---------- Intro (al abrir la página) ----------
export function montarIntro(el) {
  const pieza = (n) => `<div class="in-pieza in-p${n}"${n > 1 ? ' aria-hidden="true"' : ''}>
      <div class="in-aviso-1">${AVISO_ICONO}AVISO: LLUVIAS INTENSAS EN LA SIERRA</div>
      <div class="in-aviso-2">Posibles huaicos en las quebradas · Mantente alerta</div>
    </div>`;
  el.innerHTML = `
    <div class="in-escena">
      <div class="in-zoom">
        ${fondoSVG({ dim: 0.12, rayo: true, capa: 'sinHuaico' })}
        <div class="in-lodo">${fondoSVG({ capa: 'soloHuaico' })}</div>
      </div>
      <div class="in-oscuro"></div>
      <svg class="in-polvo" aria-hidden="true" viewBox="0 0 600 260"><g fill="#A8957D"><ellipse cx="300" cy="140" rx="220" ry="70" opacity=".55"/><ellipse cx="170" cy="110" rx="110" ry="60" opacity=".5"/><ellipse cx="430" cy="115" rx="120" ry="58" opacity=".5"/><ellipse cx="300" cy="80" rx="130" ry="56" opacity=".45"/></g></svg>
      <div class="in-cartel" role="alert" aria-label="Aviso: lluvias intensas en la sierra. Posibles huaicos en las quebradas.">
        <div class="in-brillo"></div>
        ${[1, 2, 3, 4, 5, 6].map(pieza).join('')}
        <svg class="in-grieta1" aria-hidden="true" width="640" height="124" viewBox="0 0 640 124"><path d="M218 0 L190 40 L179 68 M179 68 L352 56 L397 0" fill="none" stroke="#1A0E05" stroke-width="6"/><path d="M218 0 L190 40 L179 68 M179 68 L352 56 L397 0" fill="none" stroke="#FFF8EE" stroke-width="2.5"/></svg>
        <svg class="in-grieta2" aria-hidden="true" width="640" height="124" viewBox="0 0 640 124"><path d="M0 87 L179 68 L256 124 M352 56 L640 62 M352 56 L461 124" fill="none" stroke="#1A0E05" stroke-width="6"/><path d="M0 87 L179 68 L256 124 M352 56 L640 62 M352 56 L461 124" fill="none" stroke="#FFF8EE" stroke-width="2.5"/></svg>
      </div>
    </div>
    <div class="in-destello"></div>
    <button type="button" class="btn-saltar" data-saltar>Saltar intro ›</button>`;
}

// ---------- Título ----------
export function montarTitulo(el) {
  el.innerHTML = fondoSVG({ dim: 0.05, rayo: true, zf: 14 })
    + `<svg aria-hidden="true" class="abs" width="820" height="720" viewBox="0 0 820 720">
      <g fill="#201D1C" opacity=".5"><ellipse cx="495" cy="660" rx="113" ry="17"/><ellipse cx="294" cy="617" rx="72" ry="10"/><ellipse cx="645" cy="590" rx="49" ry="9"/></g>
      <g transform="translate(643 587) scale(-1.48 1.48)">${gatoSVG(0.24, true)}</g>
      <g transform="translate(294 611) scale(-1.65 1.65)">${perroSVG(0.18, true)}</g>
      <g transform="translate(483 655) scale(1.6)">${personajeSVG({ sw: -0.9, inclinacion: 0.55 })}</g>
    </svg>`;
}

// ---------- Escenas de entrada (antes de la fase 1) ----------
export const DURACION_ESCENAS = [4, 4, 3];

export function escenaEntrada(n, mochila) {
  const casco = mochila.some((s) => s.id === 'casco' && !s.usado);
  const saltar = '<button type="button" class="btn-saltar en-barra" data-saltar>Saltar ›</button>';
  if (n === 1) {
    const burbuja = mochila.length
      ? `<div class="en-mochila"><span>LLEVO MI MOCHILA</span><div>${mochila.map((s) => `<i>${icono(s.id, 44, ARTICULO[s.id].nombre)}</i>`).join('')}</div></div>`
      : '';
    return `${fondoSVG({ dim: 0.3, rayo: true, capa: 'sinHuaico' })}
      <section class="en-altavoz" aria-label="Mensaje del altavoz">
        <div class="en-megafono"><svg aria-hidden="true" width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 V14 H6 L13 18.5 V5.5 L6 10 Z"/><path d="M16 9 Q18 12 16 15"/><path d="M18.5 6.5 Q22.5 12 18.5 17.5"/></svg></div>
        <div><span class="en-rojo">ALERTA DE EVACUACIÓN</span><p>«Posible huaico en la quebrada. Salgan de sus casas y vayan a las zonas altas.»</p></div>
      </section>
      ${grupoPersonaje({ left: 330, top: 196, ancho: 560, alto: 470, casco })}
      ${burbuja}
      <div class="en-franja arriba">ESCENA 1 · LA ALERTA</div>
      <div class="en-franja abajo"><p>Ante una alerta, no esperes: <b class="ambar">evacúa</b>.</p>${saltar}</div>`;
  }
  if (n === 2) {
    return `<div class="abs girada">${fondoSVG({ dim: 0.18, rayo: false, capa: 'todo' })}</div>
      <div class="en-brum" aria-hidden="true">¡BRRRUUM!</div>
      ${grupoPersonaje({ left: 640, top: 200, ancho: 560, alto: 470, casco, brazosArriba: true })}
      <div class="en-guau" aria-hidden="true">¡GUAU, GUAU!</div>
      <div class="en-franja arriba">ESCENA 2 · RETUMBA LA QUEBRADA</div>
      <div class="en-franja abajo"><p>¡El huaico baja por la quebrada! <b class="ambar">No hay tiempo.</b></p>${saltar}</div>`;
  }
  return `${fondoSVG({ dim: 0.1, rayo: false, capa: 'todo', zf: 14 })}
    <div class="en-corre" aria-hidden="true">¡CORRE!</div>
    ${grupoPersonaje({ left: 320, top: 156, ancho: 560, alto: 544, casco })}
    <div class="en-franja arriba fina">ESCENA 3 · ¡CORRE!</div>
    <div class="en-franja abajo gestos"><span>↔ Inclina: carril</span><span>↑ Levanta: saltar</span><span>↓ Deslízate al bajar la cabeza</span>${saltar}</div>`;
}

// ---------- Refugio (amanecer en la zona alta) ----------
const POS_ANIMALES = [
  [500, 642, 1.05], [560, 668, 0.95], [430, 610, 0.9], [720, 668, 0.95], [800, 640, -1.05],
  [880, 612, 0.85], [950, 650, -1], [370, 580, 0.75], [1040, 600, -0.85], [1110, 640, 0.85],
];
export function refugioSVG(animales = 0, { personaje = true, rescatados = [] } = {}) {
  const persona = (x, y, color, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}"><rect x="-14" y="-62" width="28" height="44" rx="12"/><rect x="-12" y="-22" width="10" height="22" rx="4"/><rect x="2" y="-22" width="10" height="22" rx="4"/><circle cx="0" cy="-74" r="12" fill="#C68A5C" stroke="#6B3F22" stroke-width="2"/></g>`;
  const anim = POS_ANIMALES.slice(0, animales).map(([x, y, s], i) =>
    `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})">${(rescatados[i] || (i % 2 ? 'gato' : 'perro')) === 'gato' ? gatoSVG() : perroSVG()}</g>`).join('');
  return `<svg class="abs" viewBox="0 0 1280 720" width="1280" height="720" role="img" aria-label="Refugio en la cima de un cerro al amanecer, con carpas, gente y los animales rescatados">
  <defs>
    <linearGradient id="rfCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2440"/><stop offset=".45" stop-color="#4A4E78"/><stop offset=".75" stop-color="#E88A55"/><stop offset="1" stop-color="#F6C27A"/></linearGradient>
    <radialGradient id="rfSol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>
    <radialGradient id="rfFuego" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD27A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
    <linearGradient id="rfLodo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A180B"/><stop offset=".5" stop-color="#4A2E17"/><stop offset="1" stop-color="#2A180B"/></linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#rfCielo)"/>
  <ellipse cx="1010" cy="330" rx="220" ry="160" fill="url(#rfSol)"/><circle cx="1010" cy="330" r="46" fill="#FFE7A8"/>
  <polygon points="0,360 140,250 260,300 380,220 520,300 640,250 780,310 900,240 1040,300 1160,260 1280,300 1280,420 0,420" fill="#5A5478"/>
  <polygon points="0,400 180,320 340,370 500,330 700,380 880,330 1060,370 1280,340 1280,460 0,460" fill="#463F5E"/>
  <path d="M0 560 Q220 520 420 600 Q560 650 700 720 L0 720 Z" fill="url(#rfLodo)"/>
  <path d="M0 580 Q220 540 420 620 Q520 660 620 720" fill="none" stroke="#C9A77C" stroke-width="4" stroke-dasharray="26 14" opacity=".7"/>
  <path d="M240 470 Q420 420 700 430 Q1000 425 1280 440 L1280 720 L700 720 Q600 640 460 590 Q340 540 240 470 Z" fill="#7A6444"/>
  <path d="M240 470 Q420 420 700 430 Q1000 425 1280 440" fill="none" stroke="#9A8460" stroke-width="5"/>
  <g stroke-linejoin="round">
    <polygon points="300,470 380,370 460,470" fill="#E07A2E" stroke="#5A3410" stroke-width="4"/><polygon points="380,370 460,470 430,470" fill="#C8601E"/><polygon points="362,470 380,420 398,470" fill="#3A2414"/>
    <polygon points="820,462 910,352 1000,462" fill="#2B6CB0" stroke="#14304F" stroke-width="4"/><polygon points="910,352 1000,462 968,462" fill="#22578F"/><path d="M850 430 H970" stroke="#DCE3E8" stroke-width="6"/><polygon points="890,462 910,410 930,462" fill="#14304F"/>
    <polygon points="1040,458 1110,372 1180,458" fill="#E9DCC4" stroke="#6B5A48" stroke-width="4"/><polygon points="1094,458 1110,418 1126,458" fill="#6B5A48"/>
  </g>
  <path d="M660 470 V350" stroke="#3A2414" stroke-width="6"/>
  <rect x="580" y="330" width="170" height="46" rx="8" fill="#2E9E5B" stroke="#14301F" stroke-width="3"/>
  <text x="665" y="351" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">REFUGIO</text>
  <text x="665" y="368" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#D9F5E3">ZONA SEGURA</text>
  <ellipse cx="760" cy="478" rx="70" ry="30" fill="url(#rfFuego)"/>
  <path d="M745 482 L775 474 M748 474 L772 484" stroke="#5A3A22" stroke-width="5" stroke-linecap="round"/><path d="M760 476 Q752 462 760 452 Q768 462 760 476 Z" fill="#F2A93B"/>
  ${persona(480, 478, '#3E5684')}${persona(520, 482, '#B5553C', 0.8)}${persona(1010, 476, '#5E6B3A')}
  <g transform="translate(800 480)">${persona(0, 0, '#F2A93B')}<path d="M-14 -50 H14" stroke="#DCE3E8" stroke-width="4"/><path d="M12 -56 L30 -84" stroke="#C68A5C" stroke-width="8" stroke-linecap="round"/></g>
  ${personaje ? `<g transform="translate(640 650) scale(.95)"><ellipse cx="0" cy="4" rx="70" ry="12" fill="#000" opacity=".3"/>${personajeSVG({ brazosArriba: true })}</g>` : ''}
  ${anim}
</svg>`;
}
