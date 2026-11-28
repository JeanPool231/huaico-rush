import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LM } from '../js/vision/headTracker.js';
import { dibujarCamara, mostrarAvisoCalibracion } from '../js/vision/vistaCamara.js';

test('las guías siguen los ojos y el eje frente–mentón en las coordenadas del video', () => {
  const llamadas = [];
  const ctx = {
    canvas: { width: 0, height: 0 },
    clearRect(...args) { llamadas.push(['borrar', ...args]); },
    drawImage(...args) { llamadas.push(['video', ...args]); },
    beginPath() {},
    moveTo(...args) { llamadas.push(['desde', ...args]); },
    lineTo(...args) { llamadas.push(['hasta', ...args]); },
    stroke() { llamadas.push(['color', this.strokeStyle]); },
    arc(x, y) { llamadas.push(['nariz', x, y]); },
    fill() {},
  };
  const puntos = [];
  puntos[LM.FRENTE] = { x: 0.5, y: 0.25 };
  puntos[LM.MENTON] = { x: 0.625, y: 0.75 };
  puntos[LM.OJO_A] = { x: 0.375, y: 0.375 };
  puntos[LM.OJO_B] = { x: 0.75, y: 0.5 };
  puntos[LM.NARIZ] = { x: 0.5, y: 0.5 };
  const video = { videoWidth: 1280, videoHeight: 720 };

  dibujarCamara(ctx, video, puntos, { gesto: { h: 'derecha', v: 'centro' } });

  assert.deepEqual(ctx.canvas, { width: 1280, height: 720 });
  assert.deepEqual(llamadas, [
    ['borrar', 0, 0, 1280, 720],
    ['desde', 640, 180], ['hasta', 800, 540], ['color', '#4ade80'],
    ['desde', 480, 270], ['hasta', 960, 360], ['color', '#f2a93b'],
    ['nariz', 640, 360],
  ]);

  llamadas.length = 0;
  dibujarCamara(ctx, video, null, { imagen: true });
  assert.deepEqual(llamadas, [['borrar', 0, 0, 1280, 720], ['video', video, 0, 0, 1280, 720]]);
});

test('el aviso de movimiento sigue visible al reiniciar la cuenta y cede si se pierde el rostro', () => {
  const elemento = { textContent: '' };
  const pose = { lado: 0, vertical: 0.5 };

  mostrarAvisoCalibracion(elemento, pose, { estable: false, progreso: 0 });
  const aviso = elemento.textContent;
  assert.match(aviso, /movimiento/);
  mostrarAvisoCalibracion(elemento, pose, { estable: true, progreso: 0.1 });
  assert.equal(elemento.textContent, aviso);
  mostrarAvisoCalibracion(elemento, pose, { estable: true, progreso: 0.4 });
  assert.equal(elemento.textContent, '');
  mostrarAvisoCalibracion(elemento, null, { estable: false, progreso: 0 });
  assert.match(elemento.textContent, /No se detecta tu rostro/);
  mostrarAvisoCalibracion(elemento, pose, { estable: true, progreso: 0.1 });
  assert.equal(elemento.textContent, '');
});
