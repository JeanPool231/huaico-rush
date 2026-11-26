// Huaico Rush · gestos
// Lógica pura (sin DOM ni cámara): recibe la pose de la cabeza y devuelve gestos.
// Por eso se puede probar con Node o con el teclado.
//
// La pose tiene dos ejes que usamos:
//   lado     → inclinación de la cabeza (oreja hacia el hombro), en radianes
//   vertical → posición de la nariz entre frente y mentón

/**
 * Calibración: el jugador mira al frente unos segundos y guardamos su posición neutral.
 * Si se mueve demasiado durante la calibración, vuelve a empezar.
 */
export class Calibrador {
  constructor({ duracionMs = 3000, maxDesviacion = 0.03, maxDesviacionLado = 0.06, minMuestras = 15 } = {}) {
    this.duracionMs = duracionMs;
    this.maxDesviacion = maxDesviacion;
    this.maxDesviacionLado = maxDesviacionLado;
    this.minMuestras = minMuestras;
    this.reiniciar();
  }

  reiniciar() {
    this.muestras = [];
    this.inicio = null;
  }

  /**
   * @param {{lado:number, vertical:number}|null} pose
   * @param {number} t tiempo en ms
   * @returns {{ progreso:number, listo:boolean, estable:boolean, neutral?:{lado:number, vertical:number} }}
   */
  agregar(pose, t) {
    if (!pose) {
      this.reiniciar();
      return { progreso: 0, listo: false, estable: false };
    }
    if (this.inicio === null) this.inicio = t;
    this.muestras.push({ lado: pose.lado, vertical: pose.vertical });

    const prom = promedio(this.muestras);
    const movido = this.muestras.some(
      (p) => Math.abs(p.lado - prom.lado) > this.maxDesviacionLado || Math.abs(p.vertical - prom.vertical) > this.maxDesviacion,
    );
    if (movido) {
      this.reiniciar();
      this.inicio = t;
      this.muestras.push({ lado: pose.lado, vertical: pose.vertical });
      return { progreso: 0, listo: false, estable: false };
    }

    const progreso = Math.min(1, (t - this.inicio) / this.duracionMs);
    const listo = progreso >= 1 && this.muestras.length >= this.minMuestras;
    return listo ? { progreso: 1, listo: true, estable: true, neutral: prom } : { progreso, listo: false, estable: true };
  }
}

function promedio(lista) {
  const s = lista.reduce((a, p) => ({ lado: a.lado + p.lado, vertical: a.vertical + p.vertical }), { lado: 0, vertical: 0 });
  return { lado: s.lado / lista.length, vertical: s.vertical / lista.length };
}

/**
 * Detector de gestos con suavizado (media móvil) y umbral con margen (histéresis).
 *
 * Ejes (ya restada la posición neutral):
 *   dx > 0 → cabeza inclinada a la derecha del jugador · dx < 0 → a la izquierda
 *   dy > 0 → cabeza arriba                              · dy < 0 → abajo
 *
 * Eventos que devuelve (una sola vez por gesto):
 *   'izquierda', 'derecha'  → cambiar de carril / mover la selección
 *   'arriba'                → saltar / comprar
 *   'abajo'                 → empezar a agacharse / salir
 * Además, `estado.agachado` es true mientras la cabeza siga abajo.
 */
export class DetectorGestos {
  constructor(cfg) {
    this.cfg = cfg;
    this.neutral = null;
    this.buffer = [];
    this.h = 'centro'; // 'centro' | 'izquierda' | 'derecha'
    this.v = 'centro'; // 'centro' | 'arriba' | 'abajo'
  }

  fijarNeutral(neutral) {
    this.neutral = { lado: neutral.lado, vertical: neutral.vertical };
    this.buffer = [];
    this.h = 'centro';
    this.v = 'centro';
  }

  /**
   * @param {{lado:number, vertical:number}|null} pose
   * @returns {{ dx:number, dy:number, eventos:string[], estado:{h:string, v:string, agachado:boolean} } | null}
   */
  actualizar(pose) {
    if (!this.neutral || !pose) return null;
    this.buffer.push({ dx: pose.lado - this.neutral.lado, dy: this.neutral.vertical - pose.vertical });
    if (this.buffer.length > this.cfg.suavizado) this.buffer.shift();
    const dx = this.buffer.reduce((s, p) => s + p.dx, 0) / this.buffer.length;
    const dy = this.buffer.reduce((s, p) => s + p.dy, 0) / this.buffer.length;

    const eventos = [];
    const { inclinacion, arriba, abajo } = this.cfg;

    // Eje horizontal: inclinar la cabeza
    if (this.h === 'centro') {
      if (dx > inclinacion.entrar) { this.h = 'derecha'; eventos.push('derecha'); }
      else if (dx < -inclinacion.entrar) { this.h = 'izquierda'; eventos.push('izquierda'); }
    } else if (Math.abs(dx) < inclinacion.salir) {
      this.h = 'centro';
    }

    // Eje vertical: levantar / bajar la cabeza
    if (this.v === 'centro') {
      if (dy > arriba.entrar) { this.v = 'arriba'; eventos.push('arriba'); }
      else if (dy < -abajo.entrar) { this.v = 'abajo'; eventos.push('abajo'); }
    } else if (this.v === 'arriba' && dy < arriba.salir) {
      this.v = 'centro';
    } else if (this.v === 'abajo' && dy > -abajo.salir) {
      this.v = 'centro';
    }

    return { dx, dy, eventos, estado: { h: this.h, v: this.v, agachado: this.v === 'abajo' } };
  }
}
