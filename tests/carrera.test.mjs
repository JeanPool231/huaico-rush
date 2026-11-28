// Pruebas de la lógica de la carrera (sin navegador).
// Ejecutar con:  node tests/carrera.test.mjs

import { Carrera } from '../js/game/carrera.js';
import { CONFIG } from '../js/config.js';
import { PZ } from '../js/game/mundo.js';
import { DetectorGestos } from '../js/vision/gestures.js';

let fallas = 0;
const ok = (cond, msg) => {
  if (cond) console.log('  ok  ', msg);
  else { console.error('  FALLA', msg); fallas++; }
};

// Aleatorio reproducible
function semilla(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/** Carrera sin apariciones automáticas, para probar casos puntuales. */
function carreraQuieta() {
  const c = new Carrera(CONFIG.juego, semilla(7));
  c.proxObs = c.proxAnimal = c.proxKit = 1e9;
  return c;
}
function avanzar(c, segundos, dt = 1 / 60) { for (let t = 0; t < segundos; t += dt) c.update(dt); }
function poner(c, kind, carril, z = PZ - 0.6) { c.obstaculos.push({ kind, x: carril * 3, z, resuelto: false }); }

console.log('Choques y esquivas');
let c = carreraQuieta();
poner(c, 'roca', 0);
avanzar(c, 0.5);
ok(c.vidas === CONFIG.juego.vidas - 1 && c.golpes === 1, 'quedarse frente a una roca quita 1 vida');
ok(c.huaicoOff < 0, 'el golpe acerca el huaico');

c = carreraQuieta();
poner(c, 'roca', 0);
c.accion('derecha');
avanzar(c, 0.5);
ok(c.golpes === 0 && c.esquivados === 1, 'cambiar de carril esquiva la roca');

c = carreraQuieta();
poner(c, 'tronco', 0, PZ - 0.8);
c.accion('arriba');
avanzar(c, 0.5);
ok(c.golpes === 0, 'saltar esquiva el tronco');

c = carreraQuieta();
poner(c, 'tronco', 0);
avanzar(c, 0.5);
ok(c.golpes === 1, 'no saltar el tronco es golpe');

c = carreraQuieta();
c.setAgachado(true);
avanzar(c, 0.3);
poner(c, 'barrera', 0);
avanzar(c, 0.5);
ok(c.golpes === 0, 'deslizarse esquiva la barrera');

console.log('Deslizamiento con la cabeza durante un salto');
c = carreraQuieta();
const detector = new DetectorGestos(CONFIG.gestos);
detector.fijarNeutral({ lado: 0, vertical: 0.5 });
function mirar(vertical, frames) {
  for (let i = 0; i < frames; i++) {
    const gesto = detector.actualizar({ lado: 0, vertical });
    gesto.eventos.forEach((ev) => c.accion(ev));
    c.setAgachado(gesto.estado.agachado);
    c.update(1 / 60);
  }
}
mirar(0.38, 10);
mirar(0.62, 14);
ok(c.enElAire && c.estadoRender().jugador.duck === 0, 'bajar la cabeza en el aire conserva la pose de salto');
mirar(0.62, 40);
ok(c.saltoP < 0 && c.duck > 0.95, 'el gesto sostenido inicia el deslizamiento al aterrizar');
poner(c, 'cables', 0);
mirar(0.62, 30);
ok(c.esquivados === 1 && c.duck > 0.95, 'seguir mirando abajo permite pasar bajo los cables');
mirar(0.5, 25);
ok(c.estadoRender().jugador.duck < 0.01, 'volver a la posición neutral recupera la zancada');

c = carreraQuieta();
poner(c, 'barrera', 0);
c.accion('arriba');
avanzar(c, 0.5);
ok(c.golpes === 1, 'saltar NO sirve contra la barrera');

console.log('Vidas, invulnerabilidad y huaico');
c = carreraQuieta();
poner(c, 'roca', 0); poner(c, 'roca', 0, PZ - 0.3);
avanzar(c, 0.5);
ok(c.golpes === 1, 'tras un golpe hay un momento de invulnerabilidad');

c = carreraQuieta();
c.vidas = 1;
c.dinero = 10;
poner(c, 'roca', 0);
avanzar(c, 0.5);
ok(c.alcanzado === 1 && c.vidas === 2 && c.dinero === 10 - CONFIG.juego.dinero.multaAlcanzado, 'con 0 vidas el huaico te alcanza: multa y reapareces con 2 vidas');
ok(!c.terminado, 'que te alcance no termina la partida');

c = carreraQuieta();
c.huaicoOff = -2;
avanzar(c, 3);
ok(c.huaicoOff > -2, 'sin golpes el huaico se aleja poco a poco');

c = carreraQuieta();
c.casco = true;
poner(c, 'roca', 0);
avanzar(c, 0.5);
ok(c.vidas === CONFIG.juego.vidas && !c.casco, 'el casco absorbe un golpe y se rompe');

console.log('Objetos');
c = carreraQuieta();
c.items.push({ kind: 'perro', x: 0, z: PZ - 0.5, tomado: false });
avanzar(c, 0.5);
ok(c.animales === 1 && c.items.length === 0, 'pasar por un animal lo rescata');
c.items.push({ kind: 'gato', x: 3, z: PZ - 0.5, tomado: false });
avanzar(c, 0.5);
ok(c.animales === 1, 'un animal en otro carril no se rescata');
c.vidas = 2;
c.items.push({ kind: 'botiquin', x: 0, z: PZ - 0.5, tomado: false });
avanzar(c, 0.5);
ok(c.vidas === 3, 'el botiquín recupera 1 vida');

console.log('Partida corta (3 fases, sin calma) sin mover al personaje');
const cfg3 = { ...CONFIG.juego, fases: CONFIG.juego.fases.slice(0, 3), calma: { ...CONFIG.juego.calma, despuesDe: [] } };
c = new Carrera(cfg3, semilla(42));
let maxAlMismoTiempo = 0;
for (let i = 0; i < 60 * 95 && !c.terminado; i++) {
  c.update(1 / 60);
  const nuevos = c.obstaculos.filter((o) => o.z < -6.9).length;
  maxAlMismoTiempo = Math.max(maxAlMismoTiempo, nuevos);
}
ok(c.terminado, 'termina después de 3 fases de 30 s');
ok(Math.abs(c.t - (90 + CONFIG.juego.subida.avisoS)) < 0.1, `dura 90 s + 4 s de la 2.ª subida, porque no inclinó la cabeza (${c.t.toFixed(1)} s)`);
ok(c.registro.length === 3, 'guarda el detalle de las 3 fases');
ok(c.dinero >= 0, 'el dinero nunca es negativo');
ok(maxAlMismoTiempo <= 2, 'nunca aparecen más de 2 obstáculos a la vez (siempre hay un carril libre)');
ok(c.totalObs > 30, `aparecen suficientes obstáculos (${c.totalObs})`);

console.log('Efectos de la mochila');
const conMochila = (ids, dinero = 0) => {
  const m = new Carrera(CONFIG.juego, semilla(3), { mochila: ids.map((id) => ({ id, usado: false })), dinero });
  m.proxObs = m.proxAnimal = m.proxKit = 1e9;
  return m;
};
c = conMochila(['botiquin']);
ok(c.vidas === CONFIG.juego.vidas + 1 && c.mochila[0].usado, 'botiquín: empiezas con +1 vida y queda usado');
c = conMochila(['casco']);
ok(c.casco, 'casco: empiezas con escudo');
poner(c, 'roca', 0);
avanzar(c, 0.5);
ok(c.vidas === CONFIG.juego.vidas && c.mochila[0].usado, 'casco: absorbe el golpe y queda tachado en la mochila');
c = conMochila(['silbato']);
c.items.push({ kind: 'gato', x: 3, z: PZ - 0.5, tomado: false });
avanzar(c, 0.5);
ok(c.animales === 1, 'silbato: rescatas animales del carril vecino');
c = conMochila(['agua'], 10);
c.faseT = CONFIG.juego.duracionFaseS - 0.01;
avanzar(c, 0.05);
ok(c.registro[0].mochila === CONFIG.juego.dinero.agua, 'agua y comida: +S/ 1 en la fase');
ok(c.dinero === 10 + c.registro[0].total, 'el dinero de la fase se suma al que traías');
ok(conMochila(['radio']).estadoRender().radio, 'radio: el render recibe la señal para mostrar alertas');

console.log('Calma entre oleadas');
c = conMochila([], 20);
c.faseIdx = 2;
c.faseT = CONFIG.juego.duracionFaseS - 0.01;
c.obstaculos.push({ kind: 'roca', x: 0, z: -5, resuelto: false });
avanzar(c, 0.05);
ok(c.calma && c.etapaCalma === 'llega', 'al terminar la fase 3 empieza la calma');
ok(c.obstaculos.length === 0, 'la calma limpia la calle');
ok(c.siguienteEscenario === 'La carretera', 'después de la calma 1 viene la carretera');
c.proxObs = 0;
avanzar(c, 3.5);
ok(c.etapaCalma === 'sabias' && c.obstaculos.length === 0, 'a los 3 s se muestra «¿Sabías que…?» y no aparecen obstáculos');
ok(c.lodoVisible === 0 && c.estadoRender().lodo === 0, 'el lodo de atrás desaparece durante la calma');
avanzar(c, 5);
ok(c.etapaCalma === 'puesto' && c.obstaculos.length === 0, 'a los 8 s se abre el puesto');
ok(c.huaicoOff > 1, 'durante la calma el huaico se queda lejos');
c.accion('derecha');
ok(c.carril === 0, 'durante la calma el personaje no se mueve de carril');
c.cerrarPuesto();
ok(c.etapaCalma === 'oleada', 'bajar la cabeza cierra el puesto y empieza la cuenta de la oleada');
c.aplicarCompras([{ id: 'casco', usado: false }], 5);
ok(c.casco && c.dinero === 5, 'lo comprado en el puesto se activa (casco) y se descuenta el dinero');
avanzar(c, 1);
ok(c.lodoVisible > 0.5, 'con la nueva oleada el lodo vuelve a aparecer');
ok(c.cortina === null, 'el telón aún no aparece al inicio de la cuenta');
avanzar(c, 1.6);
ok(c.cortina && c.cortina.p < 0 && c.cortina.texto === 'La carretera', 'el telón de «La carretera» entra al final de la cuenta');
avanzar(c, 0.5);
ok(!c.calma && c.faseIdx === 3, 'la oleada dura 3 s y sigue la fase 4');
ok(c.lodoVisible === 1, 'el huaico vuelve a verse completo');
ok(c.cortina && c.cortina.p >= 0, 'el telón tapa el cambio de escenario y luego sale');
avanzar(c, 1.5);
ok(c.cortina === null, 'el telón se retira');

console.log('La calma completa dura 30 s');
c = conMochila([], 20);
c.faseIdx = 2;
c.faseT = CONFIG.juego.duracionFaseS - 0.01;
avanzar(c, 0.05);
avanzar(c, CONFIG.juego.calma.duracionS - 0.2);
ok(c.calma && c.etapaCalma === 'oleada', 'sin cerrar el puesto, la oleada llega al final');
avanzar(c, 0.3);
ok(!c.calma && CONFIG.juego.calma.duracionS === 30, 'la calma dura 30 s');

console.log('Obstáculos de la carretera y la noche');
c = carreraQuieta();
poner(c, 'auto', 0);
avanzar(c, 0.5);
ok(c.golpes === 1, 'quedarse frente a un auto varado es golpe');
c = carreraQuieta();
poner(c, 'poste', 0, PZ - 0.8);
c.accion('arriba');
avanzar(c, 0.5);
ok(c.golpes === 0, 'el poste caído se salta');
c = carreraQuieta();
c.setAgachado(true);
avanzar(c, 0.3);
poner(c, 'cables', 0);
avanzar(c, 0.5);
ok(c.golpes === 0, 'bajo los cables hay que agacharse');
c = carreraQuieta();
poner(c, 'cables', 0);
avanzar(c, 0.5);
ok(c.golpes === 1, 'no agacharse bajo los cables es golpe');

console.log('Charcos de lodo y botas');
c = carreraQuieta();
poner(c, 'charco', 0);
avanzar(c, 0.5);
ok(c.vidas === CONFIG.juego.vidas && c.lodo === 1, 'el lodo no quita vida…');
ok(c.huaicoOff < -0.5, '…pero te frena y el huaico se acerca');
c = conMochila(['botas']);
poner(c, 'charco', 0);
avanzar(c, 0.5);
ok(c.lodo === 0 && c.huaicoOff === 0, 'con botas el lodo no te frena');
c = carreraQuieta();
poner(c, 'charco', 0, PZ - 0.8);
c.accion('arriba');
avanzar(c, 0.5);
ok(c.lodo === 0, 'saltar el charco también lo evita');

console.log('Tutorial por escenario');
c = carreraQuieta();
ok(c.tutorial.join() === 'roca,tronco,barrera', 'en el barrio primero salen roca, tronco y barrera');
c.proxObs = 0; avanzar(c, 0.02);
ok(c.obstaculos[0].kind === 'roca' && c.obstaculos[0].etiqueta && c.obstaculos[0].x === 0, 'el primero sale en tu carril y con etiqueta');
c = conMochila([]);
c.vistos = new Set(['roca', 'tronco', 'barrera']);
c.faseIdx = 2; c.faseT = CONFIG.juego.duracionFaseS - 0.01;
avanzar(c, 0.05);
avanzar(c, CONFIG.juego.calma.duracionS + 0.1);
ok(c.tutorial.join() === 'auto,poste,charco', 'al llegar a la carretera, primero los obstáculos nuevos (auto, poste, charco)');
ok(c.estadoRender().escenario === 'carretera', 'el render recibe el escenario de la carretera');
c = new Carrera(CONFIG.juego, semilla(11));
c.proxAnimal = c.proxKit = 1e9;
c.faseIdx = 6; c.tutorial = [];
const tipos = new Set();
for (let i = 0; i < 60 * 20; i++) { c.update(1 / 60); c.obstaculos.forEach((o) => tipos.add(o.kind)); }
ok([...tipos].every((k) => ['cables', 'tronco', 'auto', 'roca'].includes(k)), `de noche solo salen sus obstáculos (${[...tipos].join(', ')})`);

console.log('Llegada a la noche');
c = conMochila(['linterna']);
c.faseIdx = 5; c.faseT = CONFIG.juego.duracionFaseS - 0.01;
avanzar(c, CONFIG.juego.calma.duracionS + 0.2);
ok(c.mensajes.some((m) => m.tipo === 'linterna') && c.estadoRender().linterna, 'con linterna: «Linterna encendida» y el render la recibe');
c = conMochila([]);
c.faseIdx = 5; c.faseT = CONFIG.juego.duracionFaseS - 0.01;
avanzar(c, CONFIG.juego.calma.duracionS + 0.2);
ok(c.mensajes.some((m) => m.tipo === 'noche') && !c.estadoRender().linterna, 'sin linterna: «Se fue la luz…»');

console.log('Partida completa (9 fases + 2 calmas) sin mover al personaje');
c = new Carrera(CONFIG.juego, semilla(9));
let calmas = 0, enCalma = false;
for (let i = 0; i < 60 * 400 && !c.terminado; i++) {
  c.update(1 / 60);
  if (c.calma && !enCalma) calmas++;
  enCalma = !!c.calma;
}
ok(c.terminado && c.registro.length === 9, 'termina después de 9 fases');
ok(calmas === 2, `hay 2 calmas (${calmas})`);
const esperado = 9 * CONFIG.juego.duracionFaseS + 2 * CONFIG.juego.calma.duracionS;
ok(Math.abs(c.t - esperado - CONFIG.juego.subida.avisoS) < 0.3, `dura 9 fases + 2 calmas + 4 s de la 2.ª subida (${c.t.toFixed(1)} s)`);
ok(!c.subio && c.medalla !== 'oro', 'sin subir a la zona segura no hay medalla de oro');

console.log('Subida a la zona segura');
const alFinal = () => { const x = conMochila([]); x.faseIdx = 8; x.faseT = CONFIG.juego.duracionFaseS - CONFIG.juego.subida.avisoS - 0.05; return x; };
c = alFinal();
avanzar(c, 0.1);
ok(c.subida && c.subida.intento === 1, 'en los últimos 4 s de la fase 9 aparece la subida');
avanzar(c, 1.2);
c.accion('derecha');
ok(c.subio && c.terminado && Math.abs(c.reaccion - 1.2) < 0.1, `inclinar a la derecha sube a la zona segura y termina (reacción ${c.reaccion.toFixed(2)} s)`);
ok(c.registro.length === 1 && c.registro[0].fase === 9, 'la fase 9 se cierra con su dinero');
c = alFinal();
avanzar(c, CONFIG.juego.subida.avisoS + 0.2);
ok(!c.terminado && c.subida.intento === 2, 'si no inclina a tiempo, hay una 2.ª subida');
c.accion('derecha');
ok(c.subio && c.terminado, 'en la 2.ª subida también puede subir');
c = alFinal();
avanzar(c, 2 * CONFIG.juego.subida.avisoS + 0.3);
ok(c.terminado && !c.subio, 'si tampoco sube en la 2.ª, la partida termina igual');

console.log('Medalla');
c = conMochila([]);
c.subio = true; c.animales = 7; c.animalesAparecidos = 10;
ok(c.medalla === 'oro', 'oro: llegó a la zona segura y rescató ≥ 60 %');
c.animales = 3;
ok(c.medalla === 'plata', 'plata: llegó a la zona segura con pocos animales');
c.subio = false; c.animales = 1;
ok(c.medalla === 'bronce', 'bronce: no subió y rescató pocos');

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
process.exitCode = fallas ? 1 : 0;
