// Huaico Rush · dinero guardado entre partidas (en el navegador del jugador).
// Si el navegador no deja guardar (modo privado), el juego sigue funcionando con el dinero inicial.

const CLAVE = 'huaicoRush.dinero';

export function leerDinero(inicial) {
  try {
    const v = localStorage.getItem(CLAVE);
    if (v === null) return inicial;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : inicial;
  } catch {
    return inicial;
  }
}

export function guardarDinero(n) {
  try { localStorage.setItem(CLAVE, String(Math.max(0, Math.floor(n)))); } catch { /* sin almacenamiento */ }
}

export function reiniciarDinero() {
  try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
}
