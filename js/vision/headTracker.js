// Huaico Rush · headTracker
// Abre la cámara, corre MediaPipe Face Landmarker en cada frame y entrega
// la "pose" de la cabeza calculada con 5 landmarks.

import { CONFIG } from '../config.js?v=5';

// Landmarks de Face Mesh que usamos (malla de 478 puntos)
export const LM = {
  NARIZ: 1, // punta de la nariz
  LADO_A: 234, // borde de la cara en el lado izquierdo de la imagen
  LADO_B: 454, // borde de la cara en el lado derecho de la imagen
  FRENTE: 10, // parte alta de la frente
  MENTON: 152, // mentón
  OJO_A: 33, // esquina externa del ojo en el lado izquierdo de la imagen
  OJO_B: 263, // esquina externa del ojo en el lado derecho de la imagen
};

/**
 * Convierte los landmarks en números que no dependen de la distancia a la cámara.
 *  - lado: ángulo (radianes) de la línea entre los ojos. Es la INCLINACIÓN de la cabeza
 *          (oreja hacia el hombro), así el jugador nunca deja de mirar la pantalla.
 *          Positivo = el jugador inclina la cabeza hacia SU derecha.
 *  - vertical: posición de la nariz a lo largo del eje frente→mentón (0 = frente, 1 = mentón).
 *          Baja cuando el jugador levanta la cabeza y sube cuando la baja. Al medirse
 *          sobre el eje de la cara, inclinar la cabeza no la cambia.
 *  - giro: posición de la nariz entre los bordes de la cara (solo informativo).
 * Las coordenadas de MediaPipe son de la imagen SIN espejo, así que la lógica no
 * depende de cómo se dibuje la cámara.
 * @param {Array<{x:number,y:number}>} lm
 * @param {number} aspecto ancho/alto del video (las coordenadas vienen normalizadas 0–1)
 */
export function calcularPose(lm, aspecto = 4 / 3) {
  const pick = (i) => (lm[i] ? { x: lm[i].x * aspecto, y: lm[i].y } : null);
  const n = pick(LM.NARIZ), a = pick(LM.LADO_A), b = pick(LM.LADO_B), f = pick(LM.FRENTE), m = pick(LM.MENTON);
  const oa = pick(LM.OJO_A), ob = pick(LM.OJO_B);
  if (!n || !a || !b || !f || !m || !oa || !ob) return null;

  // Inclinación: el ojo del lado derecho del jugador (lado izquierdo de la imagen, punto 33)
  // baja cuando inclina la cabeza a su derecha.
  const lado = -Math.atan2(ob.y - oa.y, ob.x - oa.x);

  // Vertical: proyección de la nariz sobre el eje frente→mentón.
  const ex = m.x - f.x, ey = m.y - f.y, largo2 = ex * ex + ey * ey;
  if (largo2 < 1e-9) return null;
  const vertical = ((n.x - f.x) * ex + (n.y - f.y) * ey) / largo2;

  const ancho = b.x - a.x;
  const giro = Math.abs(ancho) < 1e-6 ? 0 : 0.5 - (n.x - a.x) / ancho;
  return { lado, vertical, giro };
}

async function existe(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok;
  } catch {
    return false;
  }
}

async function elegirFuentes() {
  const { usarLocal, local, cdn } = CONFIG.mediapipe;
  if (usarLocal === true) return { ...local, origen: 'local' };
  if (usarLocal === 'auto' && (await existe(local.modelUrl)) && (await existe(local.moduleUrl))) {
    return { ...local, origen: 'local' };
  }
  return { ...cdn, origen: 'cdn' };
}

export class HeadTracker {
  /**
   * @param {HTMLVideoElement} video
   * @param {{ onFrame?: Function, onEstado?: Function }} callbacks
   *   onFrame({ landmarks, pose, fps, t }) se llama una vez por frame de cámara.
   *   onEstado(texto) informa en qué paso va la carga.
   */
  constructor(video, { onFrame, onEstado } = {}) {
    this.video = video;
    this.onFrame = onFrame;
    this.onEstado = onEstado;
    this.landmarker = null;
    this.stream = null;
    this.activo = false;
    this.ultimoTiempo = -1;
    this.fps = 0;
    this._frames = 0;
    this._t0 = 0;
    this.origen = null;
    this._loop = this._loop.bind(this);
  }

  _estado(texto) {
    if (this.onEstado) this.onEstado(texto);
  }

  async iniciar() {
    this._estado('Cargando MediaPipe…');
    const f = await elegirFuentes();
    this.origen = f.origen;
    const { FaceLandmarker, FilesetResolver } = await import(f.moduleUrl);
    const vision = await FilesetResolver.forVisionTasks(f.wasmUrl);
    const opciones = (delegate) => ({
      baseOptions: { modelAssetPath: f.modelUrl, delegate },
      runningMode: 'VIDEO',
      numFaces: 1,
    });
    try {
      this.landmarker = await FaceLandmarker.createFromOptions(vision, opciones('GPU'));
    } catch {
      // Algunas PCs del laboratorio no tienen WebGL2: se usa la CPU.
      this.landmarker = await FaceLandmarker.createFromOptions(vision, opciones('CPU'));
    }

    this._estado('Pidiendo permiso para usar la cámara…');
    const { ancho, alto } = CONFIG.camara;
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: ancho }, height: { ideal: alto }, facingMode: 'user' },
      audio: false,
    });
    this.video.srcObject = this.stream;
    await this.video.play();

    this.activo = true;
    this._t0 = performance.now();
    this._estado('Cámara activa');
    requestAnimationFrame(this._loop);
  }

  _loop() {
    if (!this.activo) return;
    requestAnimationFrame(this._loop);
    const v = this.video;
    if (v.readyState < 2 || v.currentTime === this.ultimoTiempo) return; // sin frame nuevo
    this.ultimoTiempo = v.currentTime;

    const t = performance.now();
    const res = this.landmarker.detectForVideo(v, t);

    this._frames++;
    if (t - this._t0 >= 1000) {
      this.fps = Math.round((this._frames * 1000) / (t - this._t0));
      this._frames = 0;
      this._t0 = t;
    }

    const landmarks = res.faceLandmarks && res.faceLandmarks[0] ? res.faceLandmarks[0] : null;
    if (this.onFrame) {
      const aspecto = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 4 / 3;
      this.onFrame({ landmarks, pose: landmarks ? calcularPose(landmarks, aspecto) : null, fps: this.fps, t });
    }
  }

  detener() {
    this.activo = false;
    if (this.stream) this.stream.getTracks().forEach((tr) => tr.stop());
    this.stream = null;
    this.video.srcObject = null;
    if (this.landmarker) this.landmarker.close();
    this.landmarker = null;
  }
}
