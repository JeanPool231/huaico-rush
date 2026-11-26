// Huaico Rush · proyección 3D → pantalla (la misma fórmula del mockup).
// Cámara a 45°:  yc = (dy + dz)/√2 ,  zc = (dz − dy)/√2
//                x_pantalla = CX + FOC·x/zc ,  y_pantalla = CY − FOC·yc/zc

export const CAM = { CH: 9, CZ: -5, FOC: 760, CX: 640, CY: 390 };
const S2 = Math.SQRT1_2;

/** Punto del mundo (x, h, z) → [x, y] en pantalla (1280×720). */
export function P(x, h, z) {
  const dy = h - CAM.CH, dz = z - CAM.CZ;
  const yc = S2 * (dy + dz), zc = S2 * (dz - dy);
  return [CAM.CX + (CAM.FOC * x) / zc, CAM.CY - (CAM.FOC * yc) / zc];
}

/** Escala: cuántos píxeles mide 1 unidad del mundo en ese punto. */
export function K(x, h, z) {
  const dy = h - CAM.CH, dz = z - CAM.CZ;
  return CAM.FOC / (S2 * (dz - dy));
}
