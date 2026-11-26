// Pruebas de la lógica de visión (sin cámara).
// Ejecutar con:  node tests/gestos.test.mjs

import { Calibrador, DetectorGestos } from '../js/vision/gestures.js';
import { CONFIG } from '../js/config.js';
import { calcularPose } from '../js/vision/headTracker.js';

let fallas = 0;
const ok = (cond, msg) => {
  if (cond) console.log('  ok  ', msg);
  else { console.error('  FALLA', msg); fallas++; }
};

// Cara sintética: centro (0.5, 0.5), rotada `ang` radianes en la imagen.
// ang > 0 gira en sentido horario en pantalla (y hacia abajo), que es lo que se ve
// cuando el jugador inclina la cabeza hacia su IZQUIERDA (lado derecho de la imagen baja).
function cara({ ang = 0, narizY = 0 } = {}) {
  const base = {
    1: [0, narizY], 234: [-0.2, 0], 454: [0.2, 0], 10: [0, -0.3], 152: [0, 0.3], 33: [-0.12, -0.08], 263: [0.12, -0.08],
  };
  const lm = [];
  const c = Math.cos(ang), s = Math.sin(ang);
  for (const [i, [x, y]] of Object.entries(base)) lm[i] = { x: 0.5 + x * c - y * s, y: 0.5 + x * s + y * c, z: 0 };
  return lm;
}

console.log('calcularPose');
let p = calcularPose(cara(), 1);
ok(Math.abs(p.lado) < 1e-9 && Math.abs(p.vertical - 0.5) < 1e-9, 'cara derecha → lado 0, vertical 0.5');
ok(calcularPose(cara({ ang: -0.3 }), 1).lado > 0.29, 'inclinar a la derecha del jugador → lado positivo');
ok(calcularPose(cara({ ang: 0.3 }), 1).lado < -0.29, 'inclinar a la izquierda del jugador → lado negativo');
ok(Math.abs(calcularPose(cara({ ang: 0.3 }), 1).vertical - 0.5) < 1e-9, 'inclinar no cambia el eje vertical');
ok(calcularPose(cara({ narizY: -0.06 }), 1).vertical < 0.5, 'levantar la cabeza → vertical baja');

console.log('Calibrador');
const c = new Calibrador(CONFIG.calibracion);
let r;
for (let t = 0; t <= 3100; t += 33) r = c.agregar({ lado: 0.04, vertical: 0.5 }, t);
ok(r.listo && Math.abs(r.neutral.lado - 0.04) < 1e-9, 'termina si la cabeza está quieta 3 s (y guarda una inclinación natural)');
const c2 = new Calibrador(CONFIG.calibracion);
for (let t = 0; t <= 1500; t += 33) c2.agregar({ lado: 0, vertical: 0.5 }, t);
r = c2.agregar({ lado: 0.3, vertical: 0.5 }, 1533);
ok(r.progreso === 0 && !r.listo, 'moverse durante la calibración la reinicia');
ok(!new Calibrador(CONFIG.calibracion).agregar(null, 0).listo, 'sin cara no calibra');

console.log('DetectorGestos');
const g = new DetectorGestos(CONFIG.gestos);
g.fijarNeutral({ lado: 0, vertical: 0.5 });
const correr = (lado, vertical, n = 8) => {
  let ev = [], ultimo;
  for (let i = 0; i < n; i++) { ultimo = g.actualizar({ lado, vertical }); ev = ev.concat(ultimo.eventos); }
  return { ev, ultimo };
};
let x = correr(0.3, 0.5);
ok(x.ev.join() === 'derecha', 'inclinar a la derecha dispara un solo evento');
x = correr(0.3, 0.5);
ok(x.ev.length === 0, 'mantener la cabeza inclinada no repite el evento');
x = correr(0.15, 0.5);
ok(x.ev.length === 0 && x.ultimo.estado.h === 'derecha', 'en la zona de margen no se rearma');
x = correr(0, 0.5);
ok(x.ultimo.estado.h === 'centro', 'volver al centro rearma el gesto');
x = correr(-0.3, 0.5);
ok(x.ev.join() === 'izquierda', 'inclinar a la izquierda');
correr(0, 0.5);
x = correr(0, 0.4);
ok(x.ev.join() === 'arriba', 'levantar la cabeza = arriba (saltar)');
correr(0, 0.5);
x = correr(0, 0.6);
ok(x.ev.join() === 'abajo' && x.ultimo.estado.agachado, 'bajar la cabeza = abajo y agachado');
x = correr(0, 0.5);
ok(!x.ultimo.estado.agachado, 'al volver al centro deja de agacharse');
ok(new DetectorGestos(CONFIG.gestos).actualizar({ lado: 0, vertical: 0.5 }) === null, 'sin calibrar no detecta');

console.log('Integración: landmarks → pose → gesto');
const g2 = new DetectorGestos(CONFIG.gestos);
g2.fijarNeutral(calcularPose(cara(), 1));
let evs = [];
for (let i = 0; i < 6; i++) evs = evs.concat(g2.actualizar(calcularPose(cara({ ang: -0.3 }), 1)).eventos);
ok(evs.join() === 'derecha', 'una cara inclinada a la derecha del jugador produce "derecha"');

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
process.exitCode = fallas ? 1 : 0;
