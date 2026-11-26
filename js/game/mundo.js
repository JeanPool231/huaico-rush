// Huaico Rush · constantes del mundo compartidas por la lógica y el render.
// Coordenadas del mundo: x = lateral (carriles en -3, 0, 3), h = altura, z = profundidad.
// La cámara mira desde z negativo; el personaje está fijo en z = PZ y el mundo avanza hacia +z
// (hacia el huaico), así que los obstáculos aparecen abajo en la pantalla y suben hacia el jugador.

export const PZ = 4; // profundidad fija del personaje
export const ANCHO_CARRIL = 3;
export const Z_APARICION = -7; // donde nacen obstáculos y objetos (fuera de pantalla, abajo)
export const DURACION_SALTO = 0.75; // segundos

/** Profundidad del frente del huaico en la posición lateral x. `off` < 0 lo acerca al jugador. */
export function frenteHuaico(x, t, off) {
  return 9.4 + off + 0.055 * x * x + 0.18 * Math.sin(1.7 * x + (2 * Math.PI * t) / 1.5) + 0.3 * Math.sin((2 * Math.PI * t) / 3);
}
