// Huaico Rush · efectos de sonido sintetizados con Web Audio (no usan archivos).
//
// Uso: sonidos.tocar('salto'). El navegador solo deja sonar audio después de que el
// jugador toca una tecla o hace clic, así que `despertar()` se llama en esos eventos.
// La música de los escenarios irá aparte (por ahora solo hay efectos).

const CLAVE = 'huaicoRush.sonido';

export class Sonidos {
  constructor() {
    this.ctx = null;
    this.maestro = null;
    this._ruido = null;
    let guardado = null;
    try { guardado = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
    this.activo = guardado !== 'no';
  }

  /** Crea o reanuda el audio. Llamar dentro de un evento del jugador (tecla o clic). */
  despertar() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.maestro = this.ctx.createGain();
      this.maestro.gain.value = this.activo ? 0.55 : 0;
      // un compresor suave evita que varios sonidos juntos saturen
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      this.maestro.connect(comp).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  alternar() {
    this.activo = !this.activo;
    try { localStorage.setItem(CLAVE, this.activo ? 'si' : 'no'); } catch { /* sin almacenamiento */ }
    if (this.maestro) this.maestro.gain.setTargetAtTime(this.activo ? 0.55 : 0, this.ctx.currentTime, 0.02);
    return this.activo;
  }

  get listo() { return !!this.ctx && this.ctx.state === 'running' && this.activo; }

  tocar(nombre, opciones) {
    if (!this.listo) return;
    const receta = RECETAS[nombre];
    if (receta) receta(this, this.ctx.currentTime + 0.005, opciones || {});
  }

  // ---------- piezas ----------
  /** Un tono con envolvente. tipo: sine | square | triangle | sawtooth. */
  tono(t, { f = 440, f2 = null, dur = 0.15, vol = 0.3, tipo = 'sine', ataque = 0.005, filtro = null, destino = null } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let ultimo = o.connect(g);
    if (filtro) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtro; ultimo = ultimo.connect(fl); }
    ultimo.connect(destino || this.maestro);
    o.start(t); o.stop(t + dur + 0.05);
  }

  /** Ruido filtrado (soplidos, golpes, lodo, truenos). */
  ruido(t, { dur = 0.2, vol = 0.3, tipo = 'bandpass', f = 1000, f2 = null, q = 1, ataque = 0.01 } = {}) {
    const c = this.ctx;
    if (!this._ruido) {
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this._ruido = b;
    }
    const src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this._ruido;
    fl.type = tipo; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl).connect(g).connect(this.maestro);
    src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }

  /** Varias notas seguidas: [[frecuencia, inicio, duración], …]. */
  melodia(t, notas, base = {}) { for (const [f, d, dur] of notas) this.tono(t + d, { ...base, f, dur }); }
}

// notas (Hz)
const N = { C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G6: 1568, G4: 392, C4: 262, E4: 330, A4: 440 };

const RECETAS = {
  // --- carrera ---
  carril: (s, t) => s.ruido(t, { dur: 0.14, vol: 0.18, f: 900, f2: 2600, q: 2 }),
  salto: (s, t) => s.tono(t, { f: 300, f2: 760, dur: 0.18, vol: 0.22, tipo: 'triangle' }),
  aterriza: (s, t) => s.ruido(t, { dur: 0.08, vol: 0.12, tipo: 'lowpass', f: 400 }),
  desliza: (s, t) => s.ruido(t, { dur: 0.32, vol: 0.16, tipo: 'lowpass', f: 1400, f2: 300 }),
  golpe: (s, t) => {
    s.tono(t, { f: 150, f2: 45, dur: 0.28, vol: 0.55 });
    s.ruido(t, { dur: 0.16, vol: 0.35, tipo: 'lowpass', f: 900 });
  },
  alcanzado: (s, t) => {
    s.ruido(t, { dur: 0.9, vol: 0.5, tipo: 'lowpass', f: 300, f2: 90, ataque: 0.04 });
    s.tono(t, { f: 220, f2: 70, dur: 0.6, vol: 0.3, tipo: 'sawtooth', filtro: 700 });
  },
  casco: (s, t) => {
    s.tono(t, { f: 880, dur: 0.35, vol: 0.18, tipo: 'triangle' });
    s.tono(t, { f: 1320, dur: 0.25, vol: 0.1, tipo: 'square', filtro: 3000 });
    s.ruido(t, { dur: 0.05, vol: 0.2, f: 3000 });
  },
  lodo: (s, t) => {
    s.ruido(t, { dur: 0.35, vol: 0.32, tipo: 'lowpass', f: 600, f2: 150, q: 6 });
    s.tono(t + 0.05, { f: 180, f2: 90, dur: 0.25, vol: 0.18 });
  },
  botas: (s, t) => s.tono(t, { f: 260, f2: 420, dur: 0.14, vol: 0.2, tipo: 'triangle' }),
  botiquin: (s, t) => s.melodia(t, [[N.C6, 0, 0.18], [N.E6, 0.07, 0.18], [N.G6, 0.14, 0.3]], { vol: 0.16 }),
  perro: (s, t) => {
    s.tono(t, { f: 520, f2: 260, dur: 0.12, vol: 0.28, tipo: 'sawtooth', filtro: 1600 });
    s.tono(t + 0.16, { f: 560, f2: 280, dur: 0.12, vol: 0.24, tipo: 'sawtooth', filtro: 1600 });
  },
  gato: (s, t) => {
    s.tono(t, { f: 620, f2: 950, dur: 0.18, vol: 0.18, tipo: 'triangle' });
    s.tono(t + 0.17, { f: 950, f2: 520, dur: 0.3, vol: 0.16, tipo: 'triangle' });
  },
  moneda: (s, t) => s.melodia(t, [[N.B5, 0, 0.08], [N.E6, 0.07, 0.25]], { vol: 0.14, tipo: 'square', filtro: 4000 }),
  fase: (s, t) => s.melodia(t, [[N.G5, 0, 0.12], [N.C6, 0.1, 0.12], [N.E6, 0.2, 0.25]], { vol: 0.14, tipo: 'square', filtro: 3000 }),
  linterna: (s, t) => { s.ruido(t, { dur: 0.03, vol: 0.25, f: 2500, q: 4 }); s.tono(t + 0.03, { f: 1200, dur: 0.06, vol: 0.08 }); },
  apagon: (s, t) => s.tono(t, { f: 420, f2: 50, dur: 0.7, vol: 0.25, tipo: 'sawtooth', filtro: 900 }),
  latido: (s, t) => { s.tono(t, { f: 70, f2: 45, dur: 0.14, vol: 0.45 }); s.tono(t + 0.16, { f: 65, f2: 42, dur: 0.12, vol: 0.32 }); },
  retumbo: (s, t, { dur = 1.6, vol = 0.4 }) => s.ruido(t, { dur, vol, tipo: 'lowpass', f: 160, f2: 60, ataque: 0.3 }),
  // --- calma ---
  calma: (s, t) => s.melodia(t, [[N.E5, 0, 0.5], [N.C5, 0.25, 0.7]], { vol: 0.12, tipo: 'triangle', ataque: 0.05 }),
  sabias: (s, t) => s.melodia(t, [[N.A5, 0, 0.6], [N.E6, 0.12, 0.8]], { vol: 0.1, ataque: 0.01 }),
  cuenta: (s, t) => s.tono(t, { f: 880, dur: 0.12, vol: 0.16, tipo: 'square', filtro: 2500 }),
  telon: (s, t) => s.ruido(t, { dur: 0.7, vol: 0.28, f: 300, f2: 2400, q: 1.5, ataque: 0.25 }),
  // --- subida, refugio y medallas ---
  subio: (s, t) => s.melodia(t, [[N.C5, 0, 0.12], [N.E5, 0.1, 0.12], [N.G5, 0.2, 0.12], [N.C6, 0.3, 0.45]], { vol: 0.16, tipo: 'square', filtro: 3500 }),
  refugio: (s, t) => { for (const f of [N.C4, N.E4, N.G4, N.C5]) s.tono(t, { f, dur: 1.6, vol: 0.08, tipo: 'triangle', ataque: 0.2 }); },
  medalla: (s, t, { tipo = 'bronce' }) => {
    const notas = tipo === 'oro'
      ? [[N.C5, 0, 0.14], [N.E5, 0.12, 0.14], [N.G5, 0.24, 0.14], [N.C6, 0.36, 0.14], [N.E6, 0.48, 0.5]]
      : tipo === 'plata' ? [[N.C5, 0, 0.14], [N.E5, 0.12, 0.14], [N.G5, 0.24, 0.14], [N.C6, 0.36, 0.5]]
        : [[N.C5, 0, 0.16], [N.E5, 0.14, 0.16], [N.G5, 0.28, 0.5]];
    s.melodia(t, notas, { vol: 0.15, tipo: 'square', filtro: 3200 });
  },
  // --- menús y tienda ---
  mover: (s, t) => s.tono(t, { f: 1400, dur: 0.04, vol: 0.08, tipo: 'square', filtro: 3000 }),
  comprar: (s, t) => { s.melodia(t, [[N.E6, 0, 0.07], [N.G6, 0.06, 0.2]], { vol: 0.13, tipo: 'square', filtro: 4500 }); s.ruido(t, { dur: 0.06, vol: 0.12, f: 5000 }); },
  error: (s, t) => s.tono(t, { f: 160, dur: 0.22, vol: 0.2, tipo: 'square', filtro: 900 }),
  confirmar: (s, t) => s.melodia(t, [[N.G5, 0, 0.1], [N.C6, 0.08, 0.2]], { vol: 0.12, tipo: 'triangle' }),
  fundido: (s, t) => s.ruido(t, { dur: 0.4, vol: 0.06, f: 600, f2: 1800, q: 0.8, ataque: 0.15 }),
  calibrado: (s, t) => s.melodia(t, [[N.C6, 0, 0.12], [N.G6, 0.1, 0.3]], { vol: 0.14 }),
  // --- intro ---
  trueno: (s, t) => { s.ruido(t, { dur: 0.08, vol: 0.4, tipo: 'highpass', f: 1500 }); s.ruido(t + 0.05, { dur: 2.2, vol: 0.45, tipo: 'lowpass', f: 400, f2: 60, ataque: 0.05 }); },
  rompe: (s, t) => { s.ruido(t, { dur: 0.25, vol: 0.45, f: 2500, q: 0.7 }); s.tono(t, { f: 200, f2: 40, dur: 0.4, vol: 0.4 }); },
};
