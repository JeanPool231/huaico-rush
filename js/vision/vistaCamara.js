import { LM } from './headTracker.js?v=7';

export function dibujarCamara(ctx, video, landmarks, { imagen = false, malla = false, gesto } = {}) {
  const { videoWidth: ancho, videoHeight: alto } = video;
  const { canvas } = ctx;
  if (ancho && alto) {
    if (canvas.width !== ancho) canvas.width = ancho;
    if (canvas.height !== alto) canvas.height = alto;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!ancho || !alto) return;
  if (imagen) ctx.drawImage(video, 0, 0, ancho, alto);
  if (!landmarks) return;

  if (malla) {
    ctx.fillStyle = 'rgba(74, 222, 128, .45)';
    for (const punto of landmarks) ctx.fillRect(punto.x * ancho - 1, punto.y * alto - 1, 2, 2);
  }

  const grosor = Math.max(3, ancho / 125);
  const color = (eje) => eje && eje !== 'centro' ? '#f2a93b' : '#4ade80';
  const linea = (desde, hasta, tinta) => {
    ctx.beginPath();
    ctx.moveTo(desde.x * ancho, desde.y * alto);
    ctx.lineTo(hasta.x * ancho, hasta.y * alto);
    ctx.strokeStyle = tinta;
    ctx.stroke();
  };
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  linea(landmarks[LM.FRENTE], landmarks[LM.MENTON], color(gesto?.v));
  linea(landmarks[LM.OJO_A], landmarks[LM.OJO_B], color(gesto?.h));
  const nariz = landmarks[LM.NARIZ];
  ctx.fillStyle = '#fff8ee';
  ctx.beginPath();
  ctx.arc(nariz.x * ancho, nariz.y * alto, grosor, 0, Math.PI * 2);
  ctx.fill();
}

const AVISO_MOVIMIENTO = 'Se detectó movimiento. La cuenta volvió a empezar.';

export function mostrarAvisoCalibracion(elemento, pose, resultado) {
  let texto = '';
  if (!pose) texto = 'No se detecta tu rostro. Céntralo en la cámara.';
  else if (!resultado) texto = 'Rostro detectado. Pulsa Calibrar cuando estés listo.';
  else if (!resultado.estable || (resultado.progreso < 1 / 3 && elemento.textContent === AVISO_MOVIMIENTO)) {
    texto = AVISO_MOVIMIENTO;
  }
  if (elemento.textContent !== texto) elemento.textContent = texto;
}
