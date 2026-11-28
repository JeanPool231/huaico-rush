// Huaico Rush · música de fondo sintetizada con Web Audio (sin archivos).
//
// Un tema es { nombre, bpm, pistas: [{ inst, patron, vol }] }.
// Cada patrón es un texto de pasos de semicorchea (16 por compás):
//   '.' silencio · '-' sostiene la nota anterior · 'x' golpe (batería)
//   'A4' una nota · 'A3+C4+E4' un acorde.
// Cada pista se repite sola según su largo, así una batería de 1 compás
// puede acompañar una melodía de 4.

const SEMITONO = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
function frecuencia(nota) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(nota);
  if (!m) return null;
  const s = SEMITONO[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (s / 12);
}

/** Convierte un patrón de texto en eventos { paso, notas, largo }. */
export function leerPatron(texto) {
  const tokens = texto.trim().split(/\s+/).filter((t) => t !== '|');
  const eventos = [];
  tokens.forEach((tok, i) => {
    if (tok === '.' || tok === '-') return;
    let largo = 1;
    while (tokens[i + largo] === '-') largo++;
    eventos.push({ paso: i, notas: tok === 'x' ? ['x'] : tok.split('+'), largo });
  });
  return { largo: tokens.length, eventos };
}

export class Musica {
  constructor(ctx, destino) {
    this.ctx = ctx;
    this.salida = ctx.createGain();
    this.salida.gain.value = 0.45;
    this.salida.connect(destino || ctx.destination);
    this.timer = null;
    this.tema = null;
    this._ruido = null;
    this.ritmo = 1; // multiplica el tempo del tema (sube en cada fase)
  }

  set volumen(v) { this.salida.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }

  /** Empieza un tema desde el inicio. entrada: segundos de fundido de entrada. */
  tocar(tema, { entrada = 0.05 } = {}) {
    this.parar();
    this.tema = tema;
    this.pistas = tema.pistas.map((p) => ({ ...p, ...leerPatron(p.patron) }));
    this.paso = 0;
    this.prox = this.ctx.currentTime + 0.08;
    // el bus del tema se puede apagar de golpe al cambiar de tema
    this.bus = this.ctx.createGain();
    this.bus.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(1, this.ctx.currentTime + Math.max(0.05, entrada));
    this.bus.connect(this.salida);
    this._programar();
    this.timer = setInterval(() => this._programar(), 25);
  }

  /** Detiene el tema. salida: segundos aproximados de fundido de salida. */
  parar({ salida = 0.25 } = {}) {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.bus) {
      const b = this.bus, t = this.ctx.currentTime;
      b.gain.cancelScheduledValues(t);
      b.gain.setValueAtTime(b.gain.value, t);
      b.gain.setTargetAtTime(0, t, salida / 3);
      setTimeout(() => b.disconnect(), salida * 1000 + 1500);
      this.bus = null;
    }
    this.tema = null;
  }

  get sonando() { return !!this.timer; }

  // programa con un poco de anticipación para que el ritmo no dependa de los frames
  _programar() {
    // si el navegador frenó el temporizador (pestaña en segundo plano), salta lo perdido en vez de amontonarlo
    if (this.prox < this.ctx.currentTime - 0.2) this.prox = this.ctx.currentTime + 0.05;
    while (this.prox < this.ctx.currentTime + 0.15) {
      const semi = 60 / (this.tema.bpm * this.ritmo) / 4;
      for (const p of this.pistas) {
        const i = this.paso % p.largo;
        for (const ev of p.eventos) {
          if (ev.paso !== i) continue;
          const inst = INSTRUMENTOS[p.inst];
          if (inst) for (const n of ev.notas) inst(this, this.prox, n === 'x' ? null : frecuencia(n), ev.largo * semi, p.vol ?? 1);
        }
      }
      this.paso++;
      this.prox += semi;
    }
  }

  // ---------- piezas ----------
  _env(t, vol, ataque, dur, suelta = 0.05) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + ataque);
    g.gain.setValueAtTime(Math.max(0.0002, vol), t + Math.max(ataque, dur - suelta));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + suelta);
    g.connect(this.bus);
    return g;
  }
  _osc(tipo, f, t, fin, destino, detune = 0) {
    const o = this.ctx.createOscillator();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(destino); o.start(t); o.stop(fin + 0.1);
    return o;
  }
  _filtro(tipo, f, destino, q = 0.7) {
    const fl = this.ctx.createBiquadFilter();
    fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; fl.connect(destino);
    return fl;
  }
  _noise(t, dur, destino) {
    const c = this.ctx;
    if (!this._ruido) {
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this._ruido = b;
    }
    const s = c.createBufferSource();
    s.buffer = this._ruido; s.loop = true;
    s.connect(destino); s.start(t, Math.random()); s.stop(t + dur + 0.1);
  }
}

// Cada instrumento: (musica, tiempo, frecuencia | null, duración, volumen)
const INSTRUMENTOS = {
  bombo(m, t, _f, _d, v) {
    const g = m._env(t, 0.9 * v, 0.003, 0.22, 0.08);
    const o = m._osc('sine', 150, t, t + 0.3, g);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.2);
  },
  caja(m, t, _f, _d, v) {
    m._noise(t, 0.16, m._filtro('bandpass', 1900, m._env(t, 0.45 * v, 0.002, 0.1, 0.06), 0.8));
    m._osc('triangle', 210, t, t + 0.1, m._env(t, 0.25 * v, 0.002, 0.06, 0.04));
  },
  charchas(m, t, _f, _d, v) {
    m._noise(t, 0.05, m._filtro('highpass', 7500, m._env(t, 0.16 * v, 0.001, 0.025, 0.02)));
  },
  sonajas(m, t, _f, _d, v) { // shaker andino
    m._noise(t, 0.09, m._filtro('bandpass', 5200, m._env(t, 0.14 * v, 0.02, 0.05, 0.03), 1.5));
  },
  bajo(m, t, f, d, v) {
    const fl = m._filtro('lowpass', 520, m._env(t, 0.42 * v, 0.008, d * 0.92, 0.04), 2);
    m._osc('sawtooth', f, t, t + d, fl);
    m._osc('sine', f / 2, t, t + d, fl);
  },
  bajoPulso(m, t, f, d, v) { // bajo oscuro con barrido de filtro
    const fl = m._filtro('lowpass', 900, m._env(t, 0.45 * v, 0.005, d * 0.85, 0.05), 6);
    fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(140, t + d);
    m._osc('sawtooth', f, t, t + d, fl);
  },
  quena(m, t, f, d, v) { // flauta andina: triángulo con vibrato y soplo
    const g = m._env(t, 0.26 * v, 0.045, d, 0.09);
    const o = m._osc('triangle', f, t, t + d, g);
    const lfo = m.ctx.createOscillator(), prof = m.ctx.createGain();
    lfo.frequency.value = 5.4; prof.gain.setValueAtTime(0, t); prof.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.25, d));
    lfo.connect(prof).connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.15);
    m._noise(t, Math.min(d, 0.12), m._filtro('bandpass', f * 2, m._env(t, 0.035 * v, 0.02, Math.min(d, 0.1)), 2));
  },
  charango(m, t, f, d, v) { // cuerda punteada brillante
    const fl = m._filtro('lowpass', 3800, m._env(t, 0.13 * v, 0.002, 0.16, 0.12));
    fl.frequency.setValueAtTime(3800, t); fl.frequency.exponentialRampToValueAtTime(700, t + 0.25);
    m._osc('square', f, t, t + 0.3, fl);
    m._osc('triangle', f * 2, t, t + 0.3, fl, 4);
  },
  cuerdas(m, t, f, d, v) { // cuerdas staccato
    const fl = m._filtro('lowpass', 1700, m._env(t, 0.11 * v, 0.015, Math.min(d, 0.18), 0.08));
    m._osc('sawtooth', f, t, t + d, fl, -7);
    m._osc('sawtooth', f, t, t + d, fl, 7);
  },
  colchon(m, t, f, d, v) { // pad largo y suave
    const fl = m._filtro('lowpass', 900, m._env(t, 0.08 * v, Math.min(0.6, d / 3), d, 0.5));
    for (const dt of [-9, 0, 9]) m._osc('sawtooth', f, t, t + d + 0.5, fl, dt);
  },
  chip(m, t, f, d, v) { // 8 bits
    const g = m._env(t, 0.13 * v, 0.003, d * 0.9, 0.02);
    m._osc('square', f, t, t + d, m._filtro('lowpass', 3600, g));
  },
  arpegio(m, t, f, d, v) {
    m._osc('triangle', f, t, t + d, m._env(t, 0.16 * v, 0.004, Math.min(d, 0.12), 0.06));
  },
  sierra(m, t, f, d, v) { // sintetizador agresivo
    const fl = m._filtro('lowpass', 2200, m._env(t, 0.1 * v, 0.004, Math.min(d, 0.14), 0.05), 4);
    m._osc('sawtooth', f, t, t + d, fl);
  },
  campana(m, t, f, _d, v) {
    m._osc('sine', f, t, t + 2, m._env(t, 0.13 * v, 0.003, 0.05, 1.6));
    m._osc('sine', f * 2.76, t, t + 1, m._env(t, 0.05 * v, 0.003, 0.03, 0.7));
  },
  lluvia(m, t, _f, d, v) { // cama de lluvia que dura toda la frase
    m._noise(t, d + 0.4, m._filtro('highpass', 2500, m._env(t, 0.05 * v, 0.4, d, 0.4)));
  },
  trueno(m, t, _f, _d, v) {
    const fl = m._filtro('lowpass', 420, m._env(t, 0.5 * v, 0.06, 1.4, 1.2));
    fl.frequency.setValueAtTime(420, t); fl.frequency.exponentialRampToValueAtTime(70, t + 2.4);
    m._noise(t, 2.6, fl);
  },
};
