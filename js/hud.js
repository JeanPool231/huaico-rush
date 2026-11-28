// Huaico Rush · HUD (capa HTML sobre el canvas)

import { icono } from './ui/iconos.js?v=7';
import { ARTICULO } from './game/articulos.js?v=7';

const $ = (id) => document.getElementById(id);
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Reinicia una animación CSS de una sola vez (la clase define la animación). */
function pulso(el, clase = 'pulso') {
  el.classList.remove(clase);
  void el.offsetWidth;
  el.classList.add(clase);
}
const CORAZON = (lleno) =>
  `<svg role="img" aria-label="${lleno ? 'Vida' : 'Vida perdida'}" width="24" height="22" viewBox="0 0 24 22"><path d="M12 20 L3 11 A5 5 0 0 1 12 4 A5 5 0 0 1 21 11 Z" fill="${lleno ? '#E2552D' : 'none'}" stroke="${lleno ? 'none' : '#8C7B66'}" stroke-width="2.5"/></svg>`;

export class Hud {
  constructor(cfg) {
    this.cfg = cfg;
    this.segs = $('hudSegs');
    this.segs.innerHTML = Array.from({ length: cfg.totalFases }, () => '<div><i style="width:0%"></i></div>').join('');
    this._ultimoMsg = null;
    this._vidas = null;
    this._animales = -1;
  }

  mostrar(visible) { $('hud').hidden = !visible; }

  actualizar(c) {
    $('hudFase').textContent = `FASE ${c.faseIdx + 1} / ${this.cfg.totalFases}`;
    $('hudEscenario').textContent = c.fase.escenario;
    [...this.segs.children].forEach((d, i) => {
      const pct = i < c.faseIdx ? 100 : i === c.faseIdx ? (c.faseT / this.cfg.duracionFaseS) * 100 : 0;
      d.firstChild.style.width = Math.min(100, pct).toFixed(1) + '%';
    });
    const q = Math.ceil(c.quedanS);
    $('hudQuedan').textContent = `0:${String(q).padStart(2, '0')}`;
    $('hudTotal').textContent = mmss(c.t);

    // huaico
    $('hudAlerta').hidden = !c.enAlerta;
    $('hudHuaico').hidden = c.enAlerta || !!c.calma; // en la calma ese lugar lo ocupa su barra
    const cerca = c.cercania;
    $('hudCerca').style.width = (cerca * 100).toFixed(0) + '%';
    const color = cerca > 0.75 ? '#FF6B5B' : cerca > 0.5 ? '#F2A93B' : '#C9A77C';
    $('hudCerca').style.setProperty('--cerca', color);
    $('hudCerca').classList.toggle('muy-cerca', cerca > 0.75); // forma además del color
    $('hudCercaTexto').textContent = cerca > 0.75 ? 'MUY CERCA' : cerca > 0.5 ? 'CERCA' : 'A DISTANCIA';
    $('hudCercaTexto').style.color = color;

    // rescates, dinero, distancia
    if (c.animales !== this._animales) {
      $('hudAnimalesN').textContent = c.animales;
      $('hudAnimales').classList.toggle('verde', this._animales >= 0);
      clearTimeout(this._tAnim);
      this._tAnim = setTimeout(() => $('hudAnimales').classList.remove('verde'), 900);
      this._animales = c.animales;
    }
    if (c.dinero !== this._dinero) {
      if (this._dinero != null && c.dinero > this._dinero) pulso($('hudDinero'));
      $('hudDinero').textContent = `S/ ${c.dinero}`;
      this._dinero = c.dinero;
    }
    $('hudDist').textContent = Math.round(c.avance * 2).toLocaleString('es-PE');

    // vidas
    const clave = `${c.vidas}/${c.maxVidas}`;
    if (clave !== this._vidas) {
      if (this._vidas && c.vidas < parseInt(this._vidas, 10)) pulso($('hudVidas'), 'golpe');
      $('hudVidas').innerHTML = Array.from({ length: c.maxVidas }, (_, i) => CORAZON(i < c.vidas)).join('');
      this._vidas = clave;
    }
    $('hudCasco').hidden = !c.casco;

    // mochila (lo usado sale tachado)
    const claveM = JSON.stringify(c.mochila);
    if (claveM !== this._mochila) {
      $('hudMochila').innerHTML = Array.from({ length: 3 }, (_, i) => {
        const s = c.mochila[i];
        if (!s) return '<div class="esp vacio"></div>';
        return `<div class="esp ${s.usado ? 'usado' : ''}">${icono(s.id, 30, ARTICULO[s.id].nombre)}${s.usado ? '<span class="x" aria-label="usado">✕</span>' : ''}</div>`;
      }).join('');
      this._mochila = claveM;
    }

    // mensaje flotante (último en 1,6 s)
    const m = c.mensajes[c.mensajes.length - 1];
    const toast = $('toast');
    if (m && c.t - m.t < 1.6) {
      if (m !== this._ultimoMsg) { toast.textContent = m.texto; toast.className = 'toast ' + m.tipo; pulso(toast, 'entra'); this._ultimoMsg = m; }
      toast.hidden = false;
    } else toast.hidden = true;

    // aviso de cambio de fase
    const b = $('banner');
    if (c.banner && c.t < c.banner.hasta) { b.textContent = c.banner.texto; b.hidden = false; }
    else b.hidden = true;
  }

  gesto(texto) { $('hudGesto').textContent = texto; }
  fps(texto) { $('hudFps').textContent = texto; }
}
