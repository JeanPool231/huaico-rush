// Huaico Rush · lógica de la carrera (sin dibujo ni cámara).
// Recibe acciones ('izquierda', 'derecha', 'arriba', agachado) y avanza el tiempo con update(dt).
// Incluye los efectos de la mochila y la calma entre oleadas.

import { PZ, ANCHO_CARRIL, Z_APARICION, DURACION_SALTO, frenteHuaico } from './mundo.js?v=5';

// Qué obstáculos salen en cada escenario
export const OBSTACULOS = {
  barrio: ['roca', 'tronco', 'barrera'],
  carretera: ['auto', 'poste', 'roca', 'charco'],
  noche: ['cables', 'tronco', 'auto', 'roca'],
};
// Cómo se evita cada uno
export const COMO_EVITAR = {
  roca: 'carril', auto: 'carril', // cambiar de carril
  tronco: 'salto', poste: 'salto', // saltar
  barrera: 'agachar', cables: 'agachar', // agacharse
  charco: 'lodo', // no quita vida: te frena (salvo con botas o saltándolo)
};
const NOMBRE_ANIMAL = { perro: 'Perro', gato: 'Gato' };

export class Carrera {
  /**
   * @param {object} cfg  CONFIG.juego
   * @param {() => number} rnd  generador aleatorio (para pruebas se puede fijar)
   * @param {{ mochila?: Array<{id:string, usado:boolean}>, dinero?: number }} inicio
   */
  constructor(cfg, rnd = Math.random, { mochila = [], dinero = 0 } = {}) {
    this.cfg = cfg;
    this.rnd = rnd;
    this.t = 0;
    this.faseIdx = 0;
    this.faseT = 0;
    this.avance = 0;
    this.runT = 0;

    this.carril = 0; // -1, 0, 1
    this.x = 0; // posición lateral suavizada
    this.saltoT = -1;
    this.agachadoInput = false;
    this.duck = 0;

    this.vidas = cfg.vidas;
    this.maxVidas = cfg.maxVidas;
    this.huaicoOff = 0;
    this.invulnHasta = 0;
    this.golpeHasta = -1;

    this.animales = 0;
    this.rescatados = [];
    this.botiquines = 0;
    this.golpes = 0;
    this.esquivados = 0;
    this.totalObs = 0;
    this.alcanzado = 0;
    this.dinero = dinero;
    this.dineroInicial = dinero;

    this.obstaculos = [];
    this.items = [];
    this.proxObs = 1.5;
    this.proxAnimal = 3.5;
    this.proxKit = cfg.intervaloBotiquin;
    // Tutorial: la primera vez que aparece cada tipo de obstáculo sale en tu carril y con su etiqueta
    this.vistos = new Set();
    this.tutorial = [...OBSTACULOS[cfg.fases[0].tipo]];
    this.lodo = 0; // veces que el lodo te frenó
    this.animalesAparecidos = 0;
    this.subida = null; // { desde, intento } mientras se ve «ZONA SEGURA →»
    this.subio = false;
    this.reaccion = null; // segundos que tardó en inclinar la cabeza hacia la subida

    this.faseStats = { animales: 0, golpes: 0 };
    this.registro = []; // detalle del dinero por fase (para las estadísticas finales)
    this.mensajes = []; // { texto, tipo, t } para el HUD
    this.banner = null; // { texto, hasta }
    this.calma = null; // { t, cerrado } mientras dura la calma entre oleadas
    this.lodoVisible = 1; // 1 = el huaico se ve detrás · 0 = desapareció durante la calma
    this.cortinaDesde = null; // cuándo terminó la calma, para retirar el telón
    this.terminado = false;

    this.mochila = mochila.map((s) => ({ ...s }));
    this.casco = false;
    this._aplicarMochila(true);
  }

  // ---------- consultas ----------
  get fase() { return this.cfg.fases[this.faseIdx]; }
  get saltoP() { return this.saltoT >= 0 ? this.saltoT / DURACION_SALTO : -1; }
  get enElAire() { return this.saltoT >= 0.08 && this.saltoT <= DURACION_SALTO - 0.08; }
  get invulnerable() { return this.t < this.invulnHasta; }
  /** 0 = huaico lejos · 1 = te alcanza */
  get cercania() { return Math.max(0, Math.min(1, 0.25 + (-this.huaicoOff / 3.4) * 0.75)); }
  get enAlerta() { return !this.calma && this.huaicoOff < this.cfg.huaico.alerta; }
  get quedanS() { return Math.max(0, this.cfg.duracionFaseS - this.faseT); }
  tiene(id) { return this.mochila.some((s) => s.id === id && !s.usado); }

  /** Etapa de la calma: 'llega' (0–3 s) · 'sabias' (3–8 s) · 'puesto' (8–27 s) · 'oleada' (27–30 s) · null */
  get etapaCalma() {
    if (!this.calma) return null;
    const c = this.cfg.calma, t = this.calma.t;
    if (t < c.llegaS) return 'llega';
    if (t < c.sabiasHastaS) return 'sabias';
    if (t < c.puestoHastaS && !this.calma.cerrado) return 'puesto';
    return 'oleada';
  }
  /**
   * Telón que tapa el cambio de escenario al terminar la calma.
   * p: −1 fuera a la izquierda → 0 tapando → 1 fuera a la derecha. null si no hay telón.
   */
  get cortina() {
    const dur = this.cfg.calma.cortinaS ?? 0.7;
    const datos = (p) => ({ p, tipo: this.fase.tipo, texto: this.fase.escenario, num: Math.floor(this.faseIdx / 3) + 1 });
    if (this.calma) {
      const prev = this.cfg.fases[this.faseIdx - 1];
      if (!this.fase || !prev || prev.tipo === this.fase.tipo) return null;
      const r = this.cfg.calma.duracionS - this.calma.t;
      return r < dur ? datos(-r / dur) : null;
    }
    if (this.cortinaDesde == null) return null;
    const u = this.t - this.cortinaDesde, quieto = dur * 0.6;
    if (u >= quieto + dur) { this.cortinaDesde = null; return null; }
    return datos(u < quieto ? 0 : (u - quieto) / dur);
  }
  get calmaRestanteS() { return this.calma ? Math.max(0, this.cfg.calma.duracionS - this.calma.t) : 0; }
  /** El escenario que viene después de la calma (para saber si ofrecer la linterna). */
  get siguienteEscenario() { const f = this.cfg.fases[this.faseIdx]; return f ? f.escenario : null; }

  // ---------- acciones ----------
  accion(ev) {
    if (this.terminado || this.calma) return;
    if (ev === 'derecha' && this.subida && !this.subio) {
      // ¡sale del cauce hacia la zona alta!
      this.subio = true;
      this.reaccion = this.t - this.subida.desde;
      this.carril = 1;
      this._cerrarFase();
      return;
    }
    if (ev === 'izquierda') this.carril = Math.max(-1, this.carril - 1);
    else if (ev === 'derecha') this.carril = Math.min(1, this.carril + 1);
    else if (ev === 'arriba' && this.saltoT < 0 && this.duck < 0.5) this.saltoT = 0;
  }

  setAgachado(valor) { this.agachadoInput = !!valor; }

  /** Salir del puesto antes de tiempo (bajar la cabeza): salta a la cuenta de la oleada. */
  cerrarPuesto() {
    if (this.etapaCalma === 'puesto') { this.calma.cerrado = true; this.calma.t = Math.max(this.calma.t, this.cfg.calma.puestoHastaS); }
  }

  /** Lo comprado en el puesto: nueva mochila y dinero. */
  aplicarCompras(mochila, dinero) {
    const antes = this.mochila;
    this.mochila = mochila.map((s) => ({ ...s }));
    this.dinero = dinero;
    const nuevos = this.mochila.filter((s) => !antes.some((a) => a.id === s.id && !a.usado) && !s.usado);
    for (const s of nuevos) this._activar(s);
  }

  _aplicarMochila() { for (const s of this.mochila) if (!s.usado) this._activar(s); }

  _activar(espacio) {
    if (espacio.id === 'casco') this.casco = true;
    if (espacio.id === 'botiquin') {
      // el botiquín se usa al instante: +1 vida (hasta el máximo)
      if (this.vidas < this.maxVidas) this.vidas++;
      espacio.usado = true;
    }
  }

  _msg(texto, tipo) { this.mensajes.push({ texto, tipo, t: this.t }); }

  // ---------- tiempo ----------
  update(dtBruto) {
    if (this.terminado) return;
    const dt = Math.min(dtBruto, 0.05);
    this.t += dt;
    if (this.calma) { this._updateCalma(dt); return; }

    this.faseT += dt;
    const f = this.fase;
    const v = f.velocidad;
    this.avance += v * dt;
    this.runT += dt * (v / 3);

    // movimiento del personaje
    this.x += (this.carril * ANCHO_CARRIL - this.x) * Math.min(1, dt * 12);
    if (this.saltoT >= 0) { this.saltoT += dt; if (this.saltoT >= DURACION_SALTO) this.saltoT = -1; }
    const objetivoDuck = this.agachadoInput && this.saltoT < 0 ? 1 : 0;
    this.duck += (objetivoDuck - this.duck) * Math.min(1, dt * 14);

    // el huaico vuelve a su distancia normal poco a poco
    if (this.huaicoOff < 0) this.huaicoOff = Math.min(0, this.huaicoOff + this.cfg.huaico.recuperaPorSegundo * dt);
    else this.huaicoOff = Math.max(0, this.huaicoOff - 0.6 * dt);

    // aparición de obstáculos y objetos
    this.proxObs -= dt;
    if (this.proxObs <= 0) { this._crearObstaculos(); this.proxObs = f.intervalo * (0.8 + 0.4 * this.rnd()); }
    this.proxAnimal -= dt;
    if (this.proxAnimal <= 0) {
      this._crearItem(this.rnd() < 0.5 ? 'perro' : 'gato');
      const [a, b] = this.cfg.intervaloAnimal;
      this.proxAnimal = a + (b - a) * this.rnd();
    }
    this.proxKit -= dt;
    if (this.proxKit <= 0) {
      if (this.vidas < this.maxVidas) this._crearItem('botiquin');
      this.proxKit = this.cfg.intervaloBotiquin;
    }

    // mover y resolver cruces con el personaje
    const alcanceAnimal = this.tiene('silbato') ? ANCHO_CARRIL * 1.5 : 1.5; // silbato: también carriles vecinos
    for (const o of this.obstaculos) {
      const antes = o.z;
      o.z += v * dt;
      if (!o.resuelto && antes < PZ && o.z >= PZ) this._resolverObstaculo(o);
    }
    for (const it of this.items) {
      const antes = it.z;
      it.z += v * dt;
      const alcance = it.kind === 'botiquin' ? 1.5 : alcanceAnimal;
      if (!it.tomado && antes < PZ && it.z >= PZ && Math.abs(it.x - this.x) < alcance) this._tomar(it);
    }
    // lo que alcanza el huaico desaparece
    const zf = (x) => frenteHuaico(x, this.t, this.huaicoOff);
    this.obstaculos = this.obstaculos.filter((o) => o.z < zf(o.x) - 0.6);
    this.items = this.items.filter((it) => !it.tomado && it.z < zf(it.x) - 0.6);

    const ultima = this.faseIdx === this.cfg.fases.length - 1;
    if (ultima && !this.subida && this.faseT >= this.cfg.duracionFaseS - this.cfg.subida.avisoS) {
      this.subida = { desde: this.t, intento: 1 };
      this.obstaculos = this.obstaculos.filter((o) => o.z > PZ); // camino despejado hacia la subida
    }
    if (this.faseT >= this.cfg.duracionFaseS) this._cerrarFase();
  }

  /** oro: llegó a la zona segura y rescató al menos 60 % de los animales · plata · bronce */
  get medalla() {
    const pct = this.animales / Math.max(1, this.animalesAparecidos);
    if (this.subio && pct >= 0.6) return 'oro';
    if (this.subio || pct >= 0.4) return 'plata';
    return 'bronce';
  }

  _updateCalma(dt) {
    this.calma.t += dt;
    // el huaico se detiene lejos y vuelve a acercarse en la cuenta regresiva
    const oleada = this.etapaCalma === 'oleada';
    const objetivo = oleada ? -0.4 : 1.8;
    const c = this.cfg.calma;
    this.lodoVisible = oleada ? Math.min(1, this.lodoVisible + dt / (c.lodoVuelveS || 1.5)) : Math.max(0, this.lodoVisible - dt / (c.lodoSaleS || 2.5));
    this.huaicoOff += (objetivo - this.huaicoOff) * Math.min(1, dt * 1.5);
    this.x += (this.carril * ANCHO_CARRIL - this.x) * Math.min(1, dt * 12);
    this.duck = 0;
    this.saltoT = -1;
    if (this.calma.t >= this.cfg.calma.duracionS) {
      const cambia = this.cortina !== null || this.cfg.fases[this.faseIdx - 1]?.tipo !== this.fase.tipo;
      this.calma = null;
      this.lodoVisible = 1;
      if (cambia) this.cortinaDesde = this.t;
      this.banner = { texto: `${this.fase.escenario.toUpperCase()} · FASE ${this.faseIdx + 1}`, hasta: this.t + 2.5 };
      // los obstáculos nuevos del escenario salen primero, como tutorial
      this.tutorial = OBSTACULOS[this.fase.tipo].filter((k) => !this.vistos.has(k));
      if (this.fase.tipo === 'noche') {
        if (this.tiene('linterna')) this._msg('Linterna encendida', 'linterna');
        else this._msg('Se fue la luz: sin linterna solo ves lo cercano', 'noche');
      }
    }
  }

  _carrilLibre(c) {
    const x = c * ANCHO_CARRIL;
    const cerca = (o) => Math.abs(o.x - x) < 0.1 && o.z < Z_APARICION + 3;
    return !this.obstaculos.some(cerca) && !this.items.some(cerca);
  }

  _crearObstaculos() {
    const f = this.fase;
    const libres = [-1, 0, 1].filter((c) => this._carrilLibre(c));
    if (!libres.length) return;
    if (this.tutorial.length && libres.includes(this.carril)) {
      this._agregarObstaculo(this.tutorial.shift(), this.carril);
      return;
    }
    const tipos = OBSTACULOS[f.tipo] || OBSTACULOS.barrio;
    for (let i = libres.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [libres[i], libres[j]] = [libres[j], libres[i]]; }
    // como máximo 2 a la vez: siempre queda un carril para esquivar
    const n = libres.length >= 2 && this.rnd() < f.combos ? 2 : 1;
    for (let i = 0; i < n; i++) this._agregarObstaculo(tipos[Math.floor(this.rnd() * tipos.length)], libres[i]);
  }

  _agregarObstaculo(kind, carril) {
    const etiqueta = !this.vistos.has(kind); // la primera vez de cada tipo lleva su etiqueta
    this.vistos.add(kind);
    this.obstaculos.push({ kind, x: carril * ANCHO_CARRIL, z: Z_APARICION, resuelto: false, etiqueta });
  }

  _crearItem(kind) {
    const libres = [-1, 0, 1].filter((c) => this._carrilLibre(c));
    if (!libres.length) return;
    const c = libres[Math.floor(this.rnd() * libres.length)];
    if (kind !== 'botiquin') this.animalesAparecidos++;
    this.items.push({ kind, x: c * ANCHO_CARRIL, z: Z_APARICION - 1.5, tomado: false });
  }

  _resolverObstaculo(o) {
    o.resuelto = true;
    this.totalObs++;
    const mismoCarril = Math.abs(o.x - this.x) < 1.5;
    const como = COMO_EVITAR[o.kind];
    if (como === 'lodo') {
      if (mismoCarril && !this.enElAire) this._pisarLodo();
      else this.esquivados++;
      return;
    }
    let choca = false;
    if (mismoCarril) {
      if (como === 'carril') choca = true;
      else if (como === 'salto') choca = !this.enElAire;
      else if (como === 'agachar') choca = this.duck < 0.5;
    }
    if (choca && !this.invulnerable) this._golpe();
    else this.esquivados++;
  }

  /** Charco de lodo: no quita vida, pero te frena y el huaico se acerca (con botas no pasa nada). */
  _pisarLodo() {
    if (this.tiene('botas')) { this.esquivados++; this._msg('¡Las botas no se hunden en el lodo!', 'botas'); return; }
    this.lodo++;
    this.huaicoOff -= this.cfg.huaico.acercarPorLodo;
    this.frenadoHasta = this.t + 0.8;
    this._msg('¡El lodo te frena! (con botas no te pasa)', 'lodo');
  }

  _golpe() {
    this.golpes++;
    this.faseStats.golpes++;
    this.golpeHasta = this.t + 0.5;
    this.invulnHasta = this.t + 1.2;
    if (this.casco) {
      this.casco = false;
      const s = this.mochila.find((e) => e.id === 'casco' && !e.usado);
      if (s) s.usado = true;
      this._msg('¡El casco te protegió!', 'casco');
      return;
    }
    this.vidas--;
    this.huaicoOff -= this.cfg.huaico.acercarPorGolpe;
    if (this.vidas <= 0) {
      this.alcanzado++;
      const multa = Math.min(this.dinero, this.cfg.dinero.multaAlcanzado);
      this.dinero -= multa;
      this.vidas = 2;
      this.huaicoOff = 0;
      this.invulnHasta = this.t + 2.5;
      // despeja lo que está por llegar para que el jugador respire
      this.obstaculos = this.obstaculos.filter((o) => o.z < Z_APARICION + 1);
      this._msg('¡El huaico te alcanzó!' + (multa ? ` −S/ ${multa}` : ''), 'alcanzado');
    } else {
      this._msg('¡Golpe! −1 vida', 'golpe');
    }
  }

  _tomar(it) {
    it.tomado = true;
    if (it.kind === 'botiquin') {
      this.botiquines++;
      if (this.vidas < this.maxVidas) { this.vidas++; this._msg('+1 vida', 'botiquin'); }
      else this._msg('Botiquín', 'botiquin');
    } else {
      this.rescatados.push(it.kind);
      this.animales++;
      this.faseStats.animales++;
      this._msg(`+1 ¡${NOMBRE_ANIMAL[it.kind]} rescatado!`, 'animal');
    }
  }

  _cerrarFase() {
    const d = this.cfg.dinero;
    const terminada = this.faseIdx + 1;
    if (terminada === this.cfg.fases.length && this.subida && !this.subio && this.subida.intento === 1) {
      // no inclinó a tiempo: hay una segunda subida más adelante
      this.faseT = this.cfg.duracionFaseS - this.cfg.subida.avisoS;
      this.subida = { desde: this.t, intento: 2 };
      this._msg('¡Hay otra subida más adelante! Inclina a la derecha', 'golpe');
      return;
    }
    const fila = {
      fase: terminada,
      base: d.fase,
      animales: this.faseStats.animales * d.animal,
      sinGolpes: this.faseStats.golpes === 0 ? d.sinGolpes : 0,
      mochila: this.tiene('agua') ? d.agua : 0,
    };
    fila.total = fila.base + fila.animales + fila.sinGolpes + fila.mochila;
    this.registro.push(fila);
    this.dinero += fila.total;
    this.faseT = 0;
    this.faseStats = { animales: 0, golpes: 0 };
    if (terminada >= this.cfg.fases.length) { this.terminado = true; return; }
    this.faseIdx = terminada;
    if (this.cfg.calma.despuesDe.includes(terminada)) {
      this.calma = { t: 0, cerrado: false };
      this.obstaculos = [];
      this.items = [];
      this.carril = 0;
      this.proxObs = 2;
    } else {
      this.banner = { texto: `FASE ${this.faseIdx + 1} · ¡más rápido!`, hasta: this.t + 2.2 };
    }
  }

  /** Lo que necesita el render para dibujar este instante. */
  estadoRender() {
    // durante la calma se sigue viendo el escenario que acaba de terminar
    const tipo = this.calma ? this.cfg.fases[Math.max(0, this.faseIdx - 1)].tipo : this.fase.tipo;
    return {
      escenario: tipo,
      linterna: this.tiene('linterna'),
      frenado: this.t < (this.frenadoHasta || 0),
      t: this.t,
      avance: this.avance,
      huaicoOff: this.huaicoOff,
      lodo: this.lodoVisible,
      obstaculos: this.obstaculos,
      items: this.items,
      jugador: {
        inclinacion: this.carril - this.x / ANCHO_CARRIL,
        x: this.x, saltoP: this.saltoP, duck: this.duck, runT: this.runT,
        golpe: this.t < this.golpeHasta, invulnerable: this.invulnerable, casco: this.casco, quieto: !!this.calma,
      },
      seguidores: Math.min(3, this.animales),
      rescatados: this.rescatados,
      extra: Math.max(0, this.animales - 3),
      alarma: this.enAlerta ? 0.7 + 0.3 * Math.sin(this.t * 8) : this.t < this.golpeHasta ? 0.5 : 0,
      etiquetas: this.fase.etiquetas,
      radio: this.tiene('radio'),
    };
  }
}
