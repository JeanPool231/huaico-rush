// Huaico Rush · página de prueba del control con la cabeza
// Sirve para ajustar umbrales, probar con compañeros externos y mostrar el código en la exposición.

import { CONFIG } from './config.js';
import { HeadTracker } from './vision/headTracker.js?v=2';
import { Calibrador, DetectorGestos } from './vision/gestures.js';
import { dibujarCamara, mostrarAvisoCalibracion } from './vision/vistaCamara.js?v=2';

const $ = (id) => document.getElementById(id);
const video = $('video');
const overlay = $('overlay');
const octx = overlay.getContext('2d');
const juego = $('juego');
const jctx = juego.getContext('2d');
const btnCalibrar = $('btnCalibrar');
const chkTeclado = $('chkTeclado');
const estadoCamara = $('estado');
const segundosCalibracion = CONFIG.calibracion.duracionMs / 1000;
video.parentElement.classList.toggle('espejo', CONFIG.camara.espejo);

const calibrador = new Calibrador(CONFIG.calibracion);
const detector = new DetectorGestos(CONFIG.gestos);

let tracker = null;
let faseCamara = 'apagada';
let modoTeclado = false;
let totalGestos = 0;
const teclas = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };

// ---------- Estado del mini juego ----------
const jugador = { carril: 1, saltoDesde: -1, agachado: false };

// ---------- UI ----------
const RANGO_X = 0.5; // inclinación: de -0.5 a +0.5 rad (≈ ±29°)
const RANGO_Y = 0.3; // vertical: de -0.3 a +0.3
const pct = (v, rango) => Math.max(0, Math.min(100, ((v + rango) / (2 * rango)) * 100));
const pctX = (v) => pct(v, RANGO_X);
const pctY = (v) => pct(v, RANGO_Y);
const grados = (rad) => (rad * 180) / Math.PI;

function prepararMedidores() {
  const g = CONFIG.gestos;
  const pDx = $('pistaDx'), pDy = $('pistaDy');
  pDx.style.setProperty('--entrar-izq', pctX(-g.inclinacion.entrar) + '%');
  pDx.style.setProperty('--entrar-der', pctX(g.inclinacion.entrar) + '%');
  pDy.style.setProperty('--entrar-izq', pctY(-g.abajo.entrar) + '%');
  pDy.style.setProperty('--entrar-der', pctY(g.arriba.entrar) + '%');
  const zDx = $('zonaDx'), zDy = $('zonaDy');
  zDx.style.left = pctX(-g.inclinacion.salir) + '%';
  zDx.style.width = pctX(g.inclinacion.salir) - pctX(-g.inclinacion.salir) + '%';
  zDy.style.left = pctY(-g.abajo.salir) + '%';
  zDy.style.width = pctY(g.arriba.salir) - pctY(-g.abajo.salir) + '%';
}

function estado(texto) { if (estadoCamara.textContent !== texto) estadoCamara.textContent = texto; }

const NOMBRES = {
  izquierda: '← Inclinar a la izquierda · carril',
  derecha: 'Inclinar a la derecha → · carril',
  arriba: '↑ Arriba · saltar',
  abajo: '↓ Abajo · agacharse',
};

function registrar(evento) {
  totalGestos++;
  $('contador').textContent = totalGestos + (totalGestos === 1 ? ' gesto' : ' gestos');
  const li = document.createElement('li');
  const hora = new Date().toLocaleTimeString('es-PE', { hour12: false });
  li.innerHTML = `<span>${NOMBRES[evento]}</span><span>${hora}</span>`;
  const log = $('log');
  log.prepend(li);
  while (log.children.length > 6) log.lastChild.remove();
}

function mostrarValores(r) {
  $('dxVal').textContent = grados(r.dx).toFixed(1) + '°';
  $('dyVal').textContent = r.dy.toFixed(3);
  $('agujaDx').style.left = pctX(r.dx) + '%';
  $('agujaDy').style.left = pctY(r.dy) + '%';
  $('agujaDx').classList.toggle('activa', r.estado.h !== 'centro');
  $('agujaDy').classList.toggle('activa', r.estado.v !== 'centro');
  $('estH').textContent = r.estado.h;
  $('estV').textContent = r.estado.v;
}

// ---------- Flujo principal: una pose por frame ----------
function procesar(pose, t) {
  if (faseCamara === 'encuadrando') {
    btnCalibrar.disabled = !pose;
    mostrarAvisoCalibracion(estadoCamara, pose);
    return;
  }
  if (faseCamara === 'calibrando') {
    const r = calibrador.agregar(pose, t);
    $('calibNum').textContent = Math.max(1, Math.ceil(segundosCalibracion * (1 - r.progreso)));
    $('calibBarra').style.width = r.progreso * 100 + '%';
    mostrarAvisoCalibracion(estadoCamara, pose, r);
    if (r.listo) {
      faseCamara = 'lista';
      $('calibracion').hidden = true;
      detector.fijarNeutral(r.neutral);
      $('neutral').textContent = `${grados(r.neutral.lado).toFixed(1)}° · ${r.neutral.vertical.toFixed(2)}`;
      btnCalibrar.disabled = false;
      estado('¡Calibrado! Inclina, levanta o baja la cabeza para probar los gestos.');
    }
    return;
  }
  if (faseCamara === 'lista') {
    btnCalibrar.disabled = !pose;
    if (pose) estado('¡Calibrado! Inclina, levanta o baja la cabeza para probar los gestos.');
  }
  if (!pose) { estado('No se detecta una cara.'); return; }
  const r = detector.actualizar(pose);
  if (!r) return;
  mostrarValores(r);
  for (const ev of r.eventos) {
    registrar(ev);
    if (ev === 'izquierda') jugador.carril = Math.max(0, jugador.carril - 1);
    if (ev === 'derecha') jugador.carril = Math.min(2, jugador.carril + 1);
    if (ev === 'arriba') jugador.saltoDesde = performance.now();
  }
  jugador.agachado = r.estado.agachado;
  return r.estado;
}

// ---------- Mini juego ----------
function dibujarJuego(ahora) {
  const w = juego.width, h = juego.height;
  jctx.fillStyle = '#6f6a63'; jctx.fillRect(0, 0, w, h);
  jctx.strokeStyle = '#ede7da'; jctx.lineWidth = 4; jctx.setLineDash([18, 14]);
  jctx.lineDashOffset = -(ahora / 8) % 32;
  for (const x of [w / 3, (2 * w) / 3]) { jctx.beginPath(); jctx.moveTo(x, 0); jctx.lineTo(x, h); jctx.stroke(); }
  jctx.setLineDash([]);

  const cx = (jugador.carril + 0.5) * (w / 3);
  const tSalto = jugador.saltoDesde < 0 ? 1 : (ahora - jugador.saltoDesde) / 600;
  const alto = tSalto < 1 ? Math.sin(Math.PI * tSalto) * 70 : 0;
  const esc = jugador.agachado ? 0.55 : 1;
  const base = h - 40;

  jctx.fillStyle = 'rgba(0,0,0,0.3)';
  jctx.beginPath(); jctx.ellipse(cx, base + 4, 30 * (1 - alto / 200), 8, 0, 0, Math.PI * 2); jctx.fill();
  const cuerpoH = 70 * esc, y0 = base - alto;
  jctx.fillStyle = '#3e5684'; jctx.fillRect(cx - 14, y0 - 26 * esc, 28, 26 * esc);
  jctx.fillStyle = '#f2c230'; jctx.fillRect(cx - 20, y0 - cuerpoH, 40, cuerpoH - 22 * esc);
  jctx.fillStyle = '#c68a5c'; jctx.beginPath(); jctx.arc(cx, y0 - cuerpoH - 14, 16, 0, Math.PI * 2); jctx.fill();

  jctx.fillStyle = '#fff8ee'; jctx.font = '700 14px Inter, sans-serif'; jctx.textAlign = 'center';
  const texto = alto > 0 ? '¡SALTA!' : jugador.agachado ? 'AGACHADO' : '';
  if (texto) jctx.fillText(texto, cx, 22);
}

function bucleVisual(ahora) {
  requestAnimationFrame(bucleVisual);
  if (modoTeclado) {
    const pose = {
      lado: (teclas.ArrowRight ? 0.3 : 0) - (teclas.ArrowLeft ? 0.3 : 0),
      vertical: 0.5 - (teclas.ArrowUp ? 0.1 : 0) + (teclas.ArrowDown ? 0.1 : 0),
    };
    procesar(pose, ahora);
  }
  dibujarJuego(ahora);
}

// ---------- Botones ----------
$('btnCamara').addEventListener('click', async () => {
  $('btnCamara').disabled = true;
  chkTeclado.disabled = true;
  if (modoTeclado) { chkTeclado.checked = false; modoTeclado = false; }
  try {
    tracker = new HeadTracker(video, {
      onEstado: estado,
      onFrame: ({ landmarks, pose, fps, t }) => {
        $('fps').textContent = fps + ' FPS';
        const gesto = procesar(pose, t);
        dibujarCamara(octx, video, pose ? landmarks : null, { malla: true, gesto });
      },
    });
    await tracker.iniciar();
    $('origen').textContent = tracker.origen === 'local' ? 'modelo local' : 'modelo desde internet';
    $('btnCamara').textContent = 'Cámara activa';
    faseCamara = 'encuadrando';
    $('neutral').textContent = 'sin calibrar';
    estado('Buscando tu rostro…');
  } catch (err) {
    tracker?.detener();
    tracker = null;
    console.error(err);
    estado('No se pudo iniciar: ' + (err && err.message ? err.message : err) + '. Revisa el permiso de cámara y que la página esté en localhost.');
    $('btnCamara').disabled = false;
  } finally {
    chkTeclado.disabled = false;
  }
});

btnCalibrar.addEventListener('click', () => {
  if (btnCalibrar.disabled) return;
  faseCamara = 'calibrando';
  btnCalibrar.disabled = true;
  calibrador.reiniciar();
  $('calibracion').hidden = false;
  $('calibBarra').style.width = '0%';
  $('calibNum').textContent = Math.ceil(segundosCalibracion);
  estado('');
});

chkTeclado.addEventListener('change', (e) => {
  modoTeclado = e.target.checked;
  if (modoTeclado) {
    if (tracker) { tracker.detener(); tracker = null; $('btnCamara').disabled = false; $('btnCamara').textContent = 'Iniciar cámara'; }
    faseCamara = 'apagada';
    $('calibracion').hidden = true;
    detector.fijarNeutral({ lado: 0, vertical: 0.5 });
    $('neutral').textContent = 'teclado';
    $('origen').textContent = 'simulación';
    btnCalibrar.disabled = true;
    octx.clearRect(0, 0, overlay.width, overlay.height);
    estado('Simulación: usa las flechas ← → ↑ ↓.');
  } else {
    estado('Simulación apagada.');
  }
});

addEventListener('keydown', (e) => {
  if (modoTeclado && e.key in teclas) { teclas[e.key] = true; e.preventDefault(); }
});
addEventListener('keyup', (e) => {
  if (e.key in teclas) teclas[e.key] = false;
});

prepararMedidores();
requestAnimationFrame(bucleVisual);
