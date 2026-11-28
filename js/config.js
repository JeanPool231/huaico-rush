// Huaico Rush · configuración general
// Todos los números que se ajustan probando con jugadores van aquí.

export const CONFIG = {
  mediapipe: {
    // 'auto': usa las copias locales si existen (ver descargar-mediapipe.sh); si no, las del CDN.
    // true: solo locales · false: solo CDN.
    usarLocal: 'auto',
    cdn: {
      moduleUrl: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs',
      wasmUrl: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
      modelUrl: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    },
    local: {
      moduleUrl: './lib/mediapipe/vision_bundle.mjs',
      wasmUrl: './lib/mediapipe/wasm',
      modelUrl: './models/face_landmarker.task',
    },
  },

  camara: {
    ancho: 640,
    alto: 480,
    espejo: true, // solo afecta cómo se dibuja la imagen, no la lógica
  },

  calibracion: {
    duracionMs: 3000, // "mira al frente 3 segundos"
    // Si la cabeza se mueve más que esto, la calibración vuelve a empezar
    maxDesviacion: 0.03, // eje vertical (proporción de la cara)
    maxDesviacionLado: 0.06, // inclinación (radianes, ≈ 3,5°)
    minMuestras: 15,
  },

  gestos: {
    suavizado: 5, // muestras de la media móvil
    // Umbrales con margen (histéresis): el gesto se dispara al pasar "entrar"
    // y no se puede repetir hasta que la cabeza vuelva por debajo de "salir".
    // Izquierda/derecha = inclinar la cabeza (oreja hacia el hombro), en radianes.
    // 0.2 rad ≈ 11° · 0.1 rad ≈ 6°
    inclinacion: { entrar: 0.2, salir: 0.1 },
    arriba: { entrar: 0.06, salir: 0.03 },
    abajo: { entrar: 0.06, salir: 0.03 },
  },

  juego: {
    duracionFaseS: 30,
    // 3 escenarios × 3 fases. velocidad en unidades/s; intervalo entre obstáculos en s;
    // combos = probabilidad de que salgan 2 obstáculos a la vez en carriles distintos.
    fases: [
      { tipo: 'barrio', escenario: 'El barrio', velocidad: 3.0, intervalo: 1.8, combos: 0, etiquetas: true },
      { tipo: 'barrio', escenario: 'El barrio', velocidad: 3.6, intervalo: 1.4, combos: 0.15, etiquetas: false },
      { tipo: 'barrio', escenario: 'El barrio', velocidad: 4.2, intervalo: 1.15, combos: 0.4, etiquetas: false },
      { tipo: 'carretera', escenario: 'La carretera', velocidad: 3.8, intervalo: 1.35, combos: 0.2, etiquetas: false },
      { tipo: 'carretera', escenario: 'La carretera', velocidad: 4.4, intervalo: 1.2, combos: 0.35, etiquetas: false },
      { tipo: 'carretera', escenario: 'La carretera', velocidad: 5.0, intervalo: 1.05, combos: 0.45, etiquetas: false },
      { tipo: 'noche', escenario: 'La noche', velocidad: 4.2, intervalo: 1.25, combos: 0.3, etiquetas: false },
      { tipo: 'noche', escenario: 'La noche', velocidad: 4.8, intervalo: 1.1, combos: 0.4, etiquetas: false },
      { tipo: 'noche', escenario: 'La noche', velocidad: 5.4, intervalo: 1.0, combos: 0.5, etiquetas: false },
    ],
    totalFases: 9,
    vidas: 3,
    maxVidas: 4,
    huaico: { acercarPorGolpe: 1.3, acercarPorLodo: 0.9, recuperaPorSegundo: 0.22, alerta: -2.2 },
    intervaloAnimal: [4.5, 7],
    intervaloBotiquin: 14,
    dinero: { fase: 3, animal: 2, sinGolpes: 3, agua: 1, multaAlcanzado: 5 },
    // Calma entre oleadas: después de estas fases (contando desde 1)
    // Subida a la zona segura: en los últimos segundos de la fase 9 aparece «ZONA SEGURA →»
    // y hay que inclinar la cabeza a la derecha. Si no, hay una 2.ª subida más adelante.
    subida: { avisoS: 4 },
    calma: {
      despuesDe: [3, 6],
      duracionS: 30,
      llegaS: 3, // 0–3 s: «el huaico se detuvo… no regreses»
      sabiasHastaS: 8, // 3–8 s: «¿Sabías que…?» a pantalla completa (no se puede saltar)
      puestoHastaS: 27, // 8–27 s: puesto abierto · 27–30 s: «¡se viene otra oleada!»
      lodoSaleS: 2.5, // el lodo de atrás se desvanece en este tiempo
      lodoVuelveS: 1.5, // y reaparece con la nueva oleada
      cortinaS: 0.7, // telón entre escenarios: entra, se queda y sale
    },
  },

  tienda: {
    dineroInicial: 60, // la primera vez (luego se guarda lo que ganes)
    capacidad: 3,
    multiplicadorPuesto: 1.5,
    articulosPuesto: 3,
  },
};
