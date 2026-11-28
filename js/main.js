// Huaico Rush · programa principal (máquina de estados + bucle del juego)
//
//   intro → inicio → (cámara) encuadrando → calibrando → tienda → entrada → carrera ⇄ calma → refugio → fin → tienda …
//                  → (teclado) ───────────────────────→ tienda
//
// El control con la cabeza y el teclado llaman a las mismas acciones.

import { CONFIG } from './config.js?v=7';
import { HeadTracker } from './vision/headTracker.js?v=7';
import { Calibrador, DetectorGestos } from './vision/gestures.js?v=7';
import { dibujarCamara, mostrarAvisoCalibracion } from './vision/vistaCamara.js?v=7';
import { Carrera } from './game/carrera.js?v=7';
import { Tienda, articulosPuesto } from './game/tienda.js?v=7';
import { ARTICULO } from './game/articulos.js?v=7';
import { CONSEJOS, FUENTE } from './game/consejos.js?v=7';
import { leerDinero, guardarDinero, reiniciarDinero } from './game/economia.js?v=7';
import { personajeSVG } from './render/sprites.js?v=7';
import { RenderEscena } from './render/escena.js?v=7';
import { Hud } from './hud.js?v=7';
import { pintarTienda } from './ui/tiendaUI.js?v=7';
import { icono } from './ui/iconos.js?v=7';
import { montarIntro, montarTitulo, escenaEntrada, DURACION_ESCENAS, refugioSVG } from './ui/escenas.js?v=7';
import { Sonidos } from './audio/sonidos.js?v=7';
import { Musica } from './audio/musica.js?v=7';
import { TEMAS } from './audio/temas.js?v=7';

const $ = (id) => document.getElementById(id);
const ctx = $('lienzo').getContext('2d');
const render = new RenderEscena(ctx);
const hud = new Hud(CONFIG.juego);
const sonidos = new Sonidos();
// el navegador solo deja sonar audio después de una tecla o un clic del jugador
for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, () => sonidos.despertar(), { capture: true });
const calibrador = new Calibrador(CONFIG.calibracion);
const detector = new DetectorGestos(CONFIG.gestos);
const video = $('video');
const guiaHud = $('hudGuia').getContext('2d');
const vistaCalibracion = $('calibVista').getContext('2d');
const btnCalibrar = $('btnCalibrar');
const calibEstado = $('calibEstado');
const segundosCalibracion = CONFIG.calibracion.duracionMs / 1000;
for (const vista of document.querySelectorAll('.vista-camara')) vista.classList.toggle('espejo', CONFIG.camara.espejo);

let estado = 'intro';
let carrera = new Carrera(CONFIG.juego);
let tienda = null; // tienda inicial
let listaHasta = 0; // cuenta regresiva de «¡Mochila lista!»
let puesto = null; // tienda del puesto durante la calma
let numCalma = 0;
let tracker = null;
let usaCamara = false;
const teclasDeslizar = new Set();
let agachadoCabeza = false;
let ahoraS = 0;
let finIntro = 0;
let escena = 0, finEscena = 0; // escenas de entrada
let finRefugio = 0;

// ---------- escalar el escenario 1280×720 a la ventana ----------
function ajustar() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  const st = $('stage');
  st.style.transform = `scale(${s})`;
  st.style.left = (innerWidth - 1280 * s) / 2 + 'px';
  st.style.top = (innerHeight - 720 * s) / 2 + 'px';
}
addEventListener('resize', ajustar);
ajustar();

// ---------- pantallas ----------
const PANTALLAS = ['pantallaIntro', 'pantallaInicio', 'pantallaCalibracion', 'pantallaTienda', 'pantallaEntrada', 'pantallaCalmaLlega',
  'pantallaSabias', 'pantallaPuesto', 'pantallaOleada', 'pantallaPausa', 'pantallaRefugio', 'pantallaFin'];
function mostrar(id) { for (const p of PANTALLAS) $(p).hidden = p !== id; }

/** Fundido a negro entre pantallas: tapa, cambia de pantalla y destapa. Mientras dura, no se aceptan acciones. */
let fundiendo = false;
function fundido(cambio) {
  if (fundiendo) return;
  fundiendo = true;
  sonidos.tocar('fundido');
  $('fundido').classList.add('activo');
  setTimeout(() => {
    cambio();
    setTimeout(() => { $('fundido').classList.remove('activo'); fundiendo = false; }, 60);
  }, 280);
}
const conFundido = (cambio) => () => fundido(cambio);

// ---------- intro y título ----------
function empezarIntro() {
  estado = 'intro';
  montarIntro($('pantallaIntro'));
  mostrar('pantallaIntro');
  finIntro = ahoraS + 8.3; // cuando termina de alejarse la cámara y el lodo llega
  // la intro dura 11 s: el aviso se rompe al 36 % (≈ 4 s) y el lodo baja después
  setTimeout(() => { if (estado === 'intro') sonidos.tocar('trueno'); }, 600);
  setTimeout(() => { if (estado === 'intro') { sonidos.tocar('rompe'); sonidos.tocar('retumbo', { dur: 3.5, vol: 0.45 }); } }, 3950);
}

function irTitulo() {
  if (estado !== 'intro') return;
  estado = 'inicio';
  // la portada aparece debajo y la intro se desvanece encima; el panel del título entra desde la izquierda
  const intro = $('pantallaIntro'), inicio = $('pantallaInicio');
  for (const p of PANTALLAS) $(p).hidden = p !== 'pantallaInicio' && p !== 'pantallaIntro';
  inicio.classList.add('desde-intro');
  intro.classList.add('saliendo');
  setTimeout(() => {
    intro.hidden = true;
    intro.classList.remove('saliendo');
    intro.innerHTML = ''; // libera la animación
  }, 1300);
  setTimeout(() => inicio.classList.remove('desde-intro'), 2200);
}

// ---------- tienda inicial ----------
function abrirTienda() {
  estado = 'tienda';
  hud.mostrar(false);
  $('calmaBarra').hidden = true;
  $('fondoRefugio').hidden = true;
  tienda = new Tienda({ dinero: leerDinero(CONFIG.tienda.dineroInicial), capacidad: CONFIG.tienda.capacidad });
  listaHasta = 0;
  $('mochilaLista').hidden = true;
  mostrar('pantallaTienda');
  pintarTienda($('tiendaInicial'), tienda);
}

function accionTienda(ev) {
  if (listaHasta) { if (ev === 'abajo') { sonidos.tocar('confirmar'); fundido(empezarEntrada); } return; }
  if (ev === 'izquierda') { tienda.mover(-1); sonidos.tocar('mover'); }
  else if (ev === 'derecha') { tienda.mover(1); sonidos.tocar('mover'); }
  else if (ev === 'arriba') {
    const r = tienda.comprar();
    sonidos.tocar(r.ok ? 'comprar' : 'error');
    if (r.ok && tienda.llena) mostrarMochilaLista();
  } else if (ev === 'abajo') { sonidos.tocar('confirmar'); fundido(empezarEntrada); return; }
  pintarTienda($('tiendaInicial'), tienda);
}

function mostrarMochilaLista() {
  $('listaIconos').innerHTML = tienda.mochila.map((s) => `<div>${icono(s.id, 76, ARTICULO[s.id].nombre)}</div>`).join('');
  listaHasta = ahoraS + 3;
  $('mochilaLista').hidden = false;
}

// ---------- escenas de entrada ----------
function empezarEntrada() {
  guardarDinero(tienda.dinero); // lo gastado en la tienda ya no vuelve
  listaHasta = 0;
  estado = 'entrada';
  mostrar('pantallaEntrada');
  ponerEscena(1);
}

function ponerEscena(n) {
  escena = n;
  finEscena = ahoraS + DURACION_ESCENAS[n - 1];
  $('pantallaEntrada').innerHTML = escenaEntrada(n, tienda.mochila);
}

// ---------- carrera ----------
function empezarCarrera() {
  $('pantallaEntrada').innerHTML = '';
  carrera = new Carrera(CONFIG.juego, Math.random, { mochila: tienda.mochila, dinero: tienda.dinero });
  agachadoCabeza = false;
  actualizarAgachado();
  puesto = null;
  numCalma = 0;
  estado = 'carrera';
  reiniciarSonidosCarrera();
  mostrar(null);
  hud.mostrar(true);
  $('hudCamara').hidden = !usaCamara;
}

/** Muestra lo que corresponde a cada etapa de la calma entre oleadas. */
function actualizarCalma() {
  const etapa = carrera.etapaCalma;
  const barra = $('calmaBarra');
  if (!etapa) {
    if (!barra.hidden) { barra.hidden = true; mostrar(null); puesto = null; }
    return;
  }
  barra.hidden = false;
  const rest = carrera.calmaRestanteS;
  $('calmaTiempo').textContent = `0:${String(Math.ceil(rest)).padStart(2, '0')}`;
  $('calmaRelleno').style.width = ((rest / CONFIG.juego.calma.duracionS) * 100).toFixed(1) + '%';
  barra.classList.toggle('roja', etapa === 'oleada');
  $('calmaTitulo').textContent = etapa === 'oleada' ? 'TERMINA LA CALMA' : 'CALMA ENTRE OLEADAS';

  if (etapa === 'llega') {
    if ($('pantallaCalmaLlega').hidden) { numCalma++; mostrar('pantallaCalmaLlega'); sonidos.tocar('calma'); }
  } else if (etapa === 'sabias') {
    if ($('pantallaSabias').hidden) {
      $('sabiasGrandeTexto').textContent = CONSEJOS[(numCalma - 1) % CONSEJOS.length];
      $('sabiasGrandeFuente').textContent = FUENTE;
      mostrar('pantallaSabias');
      sonidos.tocar('sabias');
    }
    $('sabiasGrandeNum').textContent = Math.max(1, Math.ceil(CONFIG.juego.calma.sabiasHastaS - (CONFIG.juego.calma.duracionS - rest)));
  } else if (etapa === 'puesto') {
    if (!puesto) {
      const noche = carrera.siguienteEscenario === 'La noche';
      const ids = articulosPuesto({ cantidad: CONFIG.tienda.articulosPuesto, forzar: noche ? ['linterna'] : [], mochila: carrera.mochila });
      puesto = new Tienda({ dinero: carrera.dinero, mochila: carrera.mochila, capacidad: CONFIG.tienda.capacidad, multiplicador: CONFIG.tienda.multiplicadorPuesto, ids });
      $('sabiasTexto').textContent = CONSEJOS[(numCalma - 1) % CONSEJOS.length];
      $('sabiasFuente').textContent = FUENTE;
      pintarTienda($('tiendaPuesto'), puesto, { puesto: true });
      mostrar('pantallaPuesto');
    }
  } else if (etapa === 'oleada') {
    if ($('pantallaOleada').hidden) {
      $('oleadaSig').textContent = carrera.siguienteEscenario;
      mostrar('pantallaOleada');
      sonidos.tocar('retumbo', { dur: rest + 0.5, vol: 0.4 });
    }
    const num = String(Math.max(1, Math.ceil(rest)));
    if ($('oleadaNum').textContent !== num || !cuentaSono) { sonidos.tocar('cuenta'); cuentaSono = true; }
    $('oleadaNum').textContent = num;
  }
}

// ---------- sonidos de la carrera ----------
const SONIDO_MENSAJE = { golpe: 'golpe', alcanzado: 'alcanzado', botiquin: 'botiquin', lodo: 'lodo', botas: 'botas', casco: 'casco', noche: 'apagon', linterna: 'linterna' };
let msgVistos = 0, bannerVisto = null, dineroVisto = 0, proxLatido = 0, enAireVisto = false, cuentaSono = false;
function reiniciarSonidosCarrera() {
  msgVistos = carrera.mensajes.length; bannerVisto = carrera.banner; dineroVisto = carrera.dinero;
  proxLatido = 0; enAireVisto = false; cuentaSono = false;
}
/** Convierte lo que pasó en este frame de la carrera en efectos de sonido. */
function sonarCarrera() {
  const c = carrera;
  for (; msgVistos < c.mensajes.length; msgVistos++) {
    const m = c.mensajes[msgVistos];
    if (m.tipo === 'animal') sonidos.tocar(/gato/i.test(m.texto) ? 'gato' : 'perro');
    else if (SONIDO_MENSAJE[m.tipo]) sonidos.tocar(SONIDO_MENSAJE[m.tipo]);
  }
  if (c.banner !== bannerVisto) {
    if (c.banner && /más rápido/.test(c.banner.texto)) sonidos.tocar('fase');
    bannerVisto = c.banner;
  }
  if (c.dinero > dineroVisto) sonidos.tocar('moneda');
  dineroVisto = c.dinero;
  const enAire = c.saltoT >= 0;
  if (enAireVisto && !enAire && !c.calma) sonidos.tocar('aterriza');
  enAireVisto = enAire;
  if (!c.calma) cuentaSono = false;
  // latido cuando el huaico está por alcanzarte
  if (c.enAlerta && ahoraS >= proxLatido) { sonidos.tocar('latido'); proxLatido = ahoraS + 0.75; }
}

// ---------- música ----------
// Tema elegido para cada escenario (las 9 opciones se escuchan en prueba-musica.html)
const MUSICA_ESCENARIO = { barrio: 'barrio-lluvia', carretera: 'carretera-persecucion', noche: 'noche-tormenta' };
const TEMA_POR_ID = Object.fromEntries(Object.values(TEMAS).flat().map((t) => [t.id, t]));
const SUBE_RITMO_POR_FASE = 0.06; // cada fase del escenario suena un 6 % más rápida
let musica = null, musicaActual = null;
/** Decide qué tema suena según la pantalla: solo en la carrera, en silencio durante la calma y la pausa. */
function actualizarMusica() {
  if (!sonidos.ctx) return; // el audio aún no se activó (falta una tecla o un clic)
  if (!musica) { musica = new Musica(sonidos.ctx, sonidos.maestro); musica.volumen = 0.42; }
  let deseado = null;
  if (estado === 'carrera' && !carrera.terminado && carrera.fase) {
    const etapa = carrera.etapaCalma;
    // en la calma se apaga; vuelve con la cuenta de «¡Se viene otra oleada!» ya con el tema del escenario nuevo
    if (!etapa || etapa === 'oleada') deseado = MUSICA_ESCENARIO[carrera.fase.tipo];
  }
  if (deseado !== musicaActual) {
    if (deseado) musica.tocar(TEMA_POR_ID[deseado], { entrada: musicaActual === null && carrera.etapaCalma === 'oleada' ? 2.5 : 0.6 });
    else musica.parar({ salida: estado === 'carrera' ? 2 : 0.4 });
    musicaActual = deseado;
  }
  if (deseado) musica.ritmo = 1 + SUBE_RITMO_POR_FASE * (carrera.faseIdx % 3);
}

/** Telón con el nombre del escenario que tapa el paso del barrio a la carretera y de la carretera a la noche. */
function actualizarCortina() {
  const c = carrera.cortina, el = $('cortina');
  if (!c) { if (!el.hidden) el.hidden = true; return; }
  if (el.hidden || el.dataset.tipo !== c.tipo) {
    sonidos.tocar('telon');
    el.dataset.tipo = c.tipo;
    $('cortinaNum').textContent = `ESCENARIO ${c.num} DE 3`;
    $('cortinaTitulo').textContent = c.texto.toUpperCase();
    $('cortinaLema').textContent = LEMA_ESCENARIO[c.tipo] || '';
    el.hidden = false;
  }
  el.style.setProperty('--p', c.p.toFixed(3));
}
const LEMA_ESCENARIO = {
  carretera: 'Atardecer · el río se desborda junto a la pista',
  noche: 'Se fue la luz · solo los relámpagos iluminan',
};

function accionPuesto(ev) {
  if (ev === 'izquierda') { puesto.mover(-1); sonidos.tocar('mover'); }
  else if (ev === 'derecha') { puesto.mover(1); sonidos.tocar('mover'); }
  else if (ev === 'arriba') {
    const r = puesto.comprar();
    sonidos.tocar(r.ok ? 'comprar' : 'error');
    if (r.ok) carrera.aplicarCompras(puesto.mochila, puesto.dinero);
  } else if (ev === 'abajo') { sonidos.tocar('confirmar'); carrera.cerrarPuesto(); return; }
  pintarTienda($('tiendaPuesto'), puesto, { puesto: true });
}

// ---------- refugio y estadísticas ----------
function llegarAlRefugio() {
  estado = 'refugio';
  hud.mostrar(false);
  $('toast').hidden = true;
  $('banner').hidden = true;
  $('calmaBarra').hidden = true;
  $('zonaSegura').hidden = true;
  guardarDinero(carrera.dinero);
  const c = carrera;
  $('fondoRefugio').innerHTML = refugioSVG(c.animales, { rescatados: c.rescatados });
  $('fondoRefugio').hidden = false;
  $('refTexto').innerHTML = c.animales
    ? `Tú y <b class="ambar">${c.animales} ${c.animales === 1 ? 'animal' : 'animales'}</b> están a salvo en la zona alta`
    : 'Estás a salvo en la zona alta';
  mostrar('pantallaRefugio');
  sonidos.tocar('refugio');
  finRefugio = ahoraS + 4.5;
}

const MEDALLAS = {
  oro: { color: '#F2C230', borde: '#A8661A', tipo: 'MEDALLA DE ORO', nombre: 'Rescatista' },
  plata: { color: '#C9CDD1', borde: '#7A7E82', tipo: 'MEDALLA DE PLATA', nombre: 'Prevenido' },
  bronce: { color: '#D9A27A', borde: '#7A4E2D', tipo: 'MEDALLA DE BRONCE', nombre: 'Sobreviviente' },
};
const HUELLA = (lleno) => `<svg role="img" aria-label="${lleno ? 'Animal rescatado' : 'Animal no rescatado'}" width="28" height="28" viewBox="0 0 24 24" fill="${lleno ? '#F2A93B' : 'none'}" stroke="${lleno ? 'none' : '#6E5E4C'}" stroke-width="1.5"><ellipse cx="12" cy="16" rx="5.5" ry="4.5"/><ellipse cx="5" cy="10" rx="2.3" ry="3"/><ellipse cx="9.3" cy="5.5" rx="2.3" ry="3"/><ellipse cx="14.7" cy="5.5" rx="2.3" ry="3"/><ellipse cx="19" cy="10" rx="2.3" ry="3"/></svg>`;

function mostrarEstadisticas() {
  estado = 'fin';
  const c = carrera;
  const m = MEDALLAS[c.medalla];
  const total = Math.max(c.animales, c.animalesAparecidos);
  $('finTitulo').textContent = c.subio ? '¡Sobreviviste al huaico!' : 'Llegaste… pero tarde';
  $('finMedalla').style.setProperty('--medalla', m.color);
  $('finMedalla').innerHTML = `
    <svg role="img" aria-label="${m.tipo}" width="130" height="150" viewBox="0 0 140 160">
      <path d="M42 0 L62 60 L44 66 L22 4 Z" fill="#2B6CB0"/><path d="M98 0 L78 60 L96 66 L118 4 Z" fill="#C62828"/>
      <circle cx="70" cy="100" r="54" fill="${m.color}" stroke="${m.borde}" stroke-width="5"/>
      <circle cx="70" cy="100" r="40" fill="none" stroke="${m.borde}" stroke-opacity=".5" stroke-width="4"/>
      <defs><clipPath id="finRetrato"><circle cx="70" cy="100" r="39"/></clipPath></defs>
      <g clip-path="url(#finRetrato)"><g transform="translate(70 172) scale(.39)">${personajeSVG({ casco: c.casco })}</g></g>
    </svg>
    <span class="m-tipo">${m.tipo}</span>
    <span class="m-nombre">${m.nombre}</span>
    <p>${c.subio ? 'Llegaste a la zona segura' : 'No subiste a tiempo a la zona segura'} y rescataste a ${c.animales} de ${total} animales.</p>
    <div class="huellas">${Array.from({ length: Math.min(14, Math.max(total, 1)) }, (_, i) => HUELLA(i < c.animales)).join('')}</div>
    <div class="escala"><span>Bronce: Sobreviviente</span><span>Plata: Prevenido</span><b>Oro: Rescatista</b></div>`;
  const dato = (l, v, color = '') => `<div><span>${l}</span><strong${color ? ` style="color:${color}"` : ''}>${v}</strong></div>`;
  const mmss = `${Math.floor(c.t / 60)}:${String(Math.floor(c.t % 60)).padStart(2, '0')}`;
  $('finStats').innerHTML =
    dato('Tiempo', mmss) +
    dato('Distancia', Math.round(c.avance * 2).toLocaleString('es-PE') + ' m') +
    dato('Obstáculos esquivados', `${c.esquivados} / ${c.totalObs}`) +
    dato('Golpes recibidos', c.golpes, '#FFB4A8') +
    dato('Botiquines recogidos', c.botiquines, '#4ADE80') +
    dato('Reacción en la subida', c.reaccion != null ? c.reaccion.toFixed(1).replace('.', ',') + ' s' : '—', '#4ADE80') +
    dato('Veces que te alcanzó', c.alcanzado) +
    dato('Vidas al llegar', `${c.vidas} / ${c.maxVidas}`);
  $('finMochila').innerHTML = (c.mochila.length ? c.mochila.map((s) => icono(s.id, 40, ARTICULO[s.id].nombre)).join('') : '')
    + `<span>Tu mochila tenía <b>${c.mochila.length} de los 7</b> artículos recomendados</span>`;
  $('finTabla').innerHTML = c.registro
    .map((r) => `<tr><td>${r.fase}</td><td>+${r.base}</td><td>${r.animales ? '+' + r.animales : '—'}</td><td>${r.sinGolpes ? '+' + r.sinGolpes : '—'}</td><td>${r.mochila ? '+' + r.mochila : '—'}</td><td>S/ ${r.total}</td></tr>`)
    .join('');
  const ganado = c.registro.reduce((s, r) => s + r.total, 0);
  $('finGuardado').innerHTML = `<div><b>Total ganado</b><b class="ambar">S/ ${ganado}</b></div><div style="color:#4ADE80"><span>Guardado para tu próxima partida</span><span>S/ ${c.dinero}</span></div>`;
  mostrar('pantallaFin');
  setTimeout(() => sonidos.tocar('medalla', { tipo: c.medalla }), 350);
}

// ---------- acciones (cabeza o teclado) ----------
const TEXTO_GESTO = { izquierda: 'Inclinada ← — izquierda', derecha: 'Inclinada → — derecha', arriba: 'Cabeza ↑ — salta', abajo: 'Cabeza ↓ — Deslízate' };

function accion(ev) {
  if (fundiendo) return;
  if (estado === 'intro') irTitulo();
  else if (estado === 'tienda') accionTienda(ev);
  else if (estado === 'entrada') { if (ev === 'abajo') fundido(empezarCarrera); }
  else if (estado === 'carrera') {
    if (carrera.etapaCalma === 'puesto' && puesto) accionPuesto(ev);
    else {
      const antes = { carril: carrera.carril, salto: carrera.saltoT, subio: carrera.subio };
      carrera.accion(ev);
      if (carrera.subio && !antes.subio) sonidos.tocar('subio');
      else if (carrera.carril !== antes.carril) sonidos.tocar('carril');
      else if (carrera.saltoT >= 0 && antes.salto < 0) sonidos.tocar('salto');
    }
  } else if (estado === 'refugio') { if (ev === 'abajo') fundido(mostrarEstadisticas); }
  else if (estado === 'fin' && ev === 'arriba') fundido(abrirTienda);
}
let deslizando = false;
function actualizarAgachado() {
  const valor = teclasDeslizar.size > 0 || agachadoCabeza;
  if (valor && !deslizando && estado === 'carrera' && !carrera.calma) sonidos.tocar('desliza');
  deslizando = valor;
  carrera.setAgachado(valor);
}
const enMenu = () => estado === 'tienda' || estado === 'entrada' || estado === 'refugio' || (estado === 'carrera' && carrera.etapaCalma === 'puesto');

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if ((k === ' ' || k === 'enter') && e.target.closest?.('button')) return;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'm') { alternarSonido(); return; }
  if (fundiendo) return;
  if (estado === 'intro') { irTitulo(); return; }
  if (k === 'arrowleft' || k === 'a') accion('izquierda');
  else if (k === 'arrowright' || k === 'd') accion('derecha');
  else if (k === 'arrowup' || k === 'w' || k === ' ') accion('arriba');
  else if (k === 'arrowdown' || k === 's' || (k === 'enter' && enMenu())) {
    if (k !== 'enter') { teclasDeslizar.add(k); actualizarAgachado(); }
    if (enMenu()) accion('abajo');
  } else if (k === 'p' && (estado === 'carrera' || estado === 'pausa')) {
    estado = estado === 'carrera' ? 'pausa' : 'carrera';
    $('pantallaPausa').hidden = estado !== 'pausa';
  } else if (k === 'r' && estado === 'fin') fundido(abrirTienda);
  else if (k === 'enter' && estado === 'inicio') $('btnTeclado').click();
});
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (teclasDeslizar.delete(k)) actualizarAgachado();
});
addEventListener('blur', () => { teclasDeslizar.clear(); actualizarAgachado(); });
// botones «Saltar» de la intro y de las escenas
$('stage').addEventListener('click', (e) => {
  if (!e.target.closest('[data-saltar]')) return;
  if (estado === 'intro') irTitulo();
  else if (estado === 'entrada') fundido(empezarCarrera);
});

// ---------- cámara ----------
function alFrame({ landmarks, pose, fps, t }) {
  hud.fps(fps + ' FPS');
  if (estado === 'encuadrando' || estado === 'calibrando') {
    dibujarCamara(vistaCalibracion, video, pose ? landmarks : null, { imagen: true });
  }
  if (estado === 'encuadrando') {
    btnCalibrar.disabled = !pose;
    mostrarAvisoCalibracion(calibEstado, pose);
    return;
  }
  if (estado === 'calibrando') {
    const r = calibrador.agregar(pose, t);
    $('calibNum').textContent = Math.max(1, Math.ceil(segundosCalibracion * (1 - r.progreso)));
    $('calibBarra').style.width = r.progreso * 100 + '%';
    mostrarAvisoCalibracion(calibEstado, pose, r);
    if (r.listo && !fundiendo) { detector.fijarNeutral(r.neutral); sonidos.tocar('calibrado'); fundido(abrirTienda); }
    return;
  }
  const r = detector.actualizar(pose);
  if (estado === 'carrera' || estado === 'pausa') {
    dibujarCamara(guiaHud, video, pose ? landmarks : null, { gesto: r?.estado });
    if (!pose) hud.gesto('No se detecta tu rostro');
  }
  if (!r) { agachadoCabeza = false; actualizarAgachado(); return; }
  for (const ev of r.eventos) accion(ev);
  hud.gesto(TEXTO_GESTO[r.eventos.at(-1)] || TEXTO_GESTO[r.estado.v] || TEXTO_GESTO[r.estado.h] || 'Cabeza al centro');
  const agachado = r.estado.agachado && estado === 'carrera' && !carrera.calma;
  if (agachadoCabeza !== agachado) { agachadoCabeza = agachado; actualizarAgachado(); }
}

$('btnCamara').addEventListener('click', async () => {
  $('btnCamara').disabled = true;
  $('btnTeclado').disabled = true;
  try {
    tracker = new HeadTracker(video, { onFrame: alFrame, onEstado: (txt) => { $('estadoInicio').textContent = txt; } });
    await tracker.iniciar();
    usaCamara = true;
    fundido(() => {
      estado = 'encuadrando';
      calibEstado.textContent = 'Buscando tu rostro…';
      mostrar('pantallaCalibracion');
      $('calibTitulo').focus();
    });
  } catch (err) {
    tracker?.detener();
    tracker = null;
    console.error(err);
    $('estadoInicio').textContent = 'No se pudo usar la cámara (' + (err && err.message ? err.message : err) + '). Puedes jugar con teclado.';
    $('btnCamara').disabled = false;
    $('btnTeclado').disabled = false;
  }
});

btnCalibrar.addEventListener('click', () => {
  if (estado !== 'encuadrando' || btnCalibrar.disabled) return;
  estado = 'calibrando';
  calibrador.reiniciar();
  btnCalibrar.hidden = true;
  $('calibNum').textContent = Math.ceil(segundosCalibracion);
  $('calibBarra').style.width = '0%';
  $('calibProgreso').hidden = false;
  calibEstado.textContent = '';
});

$('btnTeclado').addEventListener('click', () => { usaCamara = false; sonidos.tocar('confirmar'); fundido(abrirTienda); });
$('btnOtraVez').addEventListener('click', conFundido(abrirTienda));
function alternarSonido() {
  const activo = sonidos.alternar();
  $('btnSonido').textContent = activo ? 'Sonido: sí (M)' : 'Sonido: no (M)';
  $('btnSonido').setAttribute('aria-pressed', String(activo));
}
$('btnSonido').textContent = sonidos.activo ? 'Sonido: sí (M)' : 'Sonido: no (M)';
$('btnSonido').setAttribute('aria-pressed', String(sonidos.activo));
$('btnSonido').addEventListener('click', alternarSonido);

$('btnReiniciarDinero').addEventListener('click', () => {
  reiniciarDinero();
  $('estadoInicio').textContent = `Dinero reiniciado: empiezas con S/ ${CONFIG.tienda.dineroInicial}.`;
});

// ---------- bucle ----------
let ultimo = performance.now();
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const dt = Math.min(0.1, (ahora - ultimo) / 1000);
  ultimo = ahora;
  paso(dt, ahora / 1000);
}

/** Un frame del juego (también se puede llamar a mano desde la consola: huaico.paso(1/60, n)). */
function paso(dt, segundos = ahoraS + dt) {
  ahoraS = segundos;

  if (estado === 'intro' && ahoraS >= finIntro) irTitulo();
  if (estado === 'entrada' && ahoraS >= finEscena && !fundiendo) {
    if (escena < DURACION_ESCENAS.length) { const n = escena + 1; fundido(() => ponerEscena(n)); }
    else fundido(empezarCarrera);
  }
  if (estado === 'refugio' && ahoraS >= finRefugio) fundido(mostrarEstadisticas);
  if (estado === 'tienda' && listaHasta) {
    $('listaNum').textContent = Math.max(1, Math.ceil(listaHasta - ahoraS));
    if (ahoraS >= listaHasta) fundido(empezarEntrada);
  }

  if (estado === 'carrera') {
    carrera.update(dt);
    sonarCarrera();
    actualizarCalma();
    $('zonaSegura').hidden = !(carrera.subida && !carrera.subio && !carrera.terminado);
    actualizarCortina();
    if (carrera.terminado) fundido(llegarAlRefugio);
  }

  actualizarMusica();

  // el canvas del juego solo se dibuja cuando se ve
  if (estado === 'carrera' || estado === 'pausa' || estado === 'encuadrando' || estado === 'calibrando' || estado === 'tienda') {
    render.dibujar(carrera.estadoRender());
    if (estado === 'carrera' || estado === 'pausa') hud.actualizar(carrera);
  }
}

montarTitulo($('fondoTitulo'));
empezarIntro();
requestAnimationFrame(bucle);

// Para depurar desde la consola: huaico.carrera, huaico.tienda, huaico.paso(1/60, 300)
window.huaico = {
  get carrera() { return carrera; }, get tienda() { return tienda; }, get puesto() { return puesto; }, get estado() { return estado; },
  sonidos,
  get musica() { return musica; },
  /** Avanza el juego `n` frames de `dt` segundos (útil para probar sin esperar). */
  paso(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) paso(dt); },
};
