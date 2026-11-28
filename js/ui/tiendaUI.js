// Huaico Rush · dibuja una Tienda (inicial o puesto) dentro de un contenedor HTML.

import { icono } from './iconos.js?v=5';
import { ARTICULO } from '../game/articulos.js?v=5';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * @param {HTMLElement} cont
 * @param {import('../game/tienda.js?v=5').Tienda} tienda
 * @param {{ puesto?: boolean }} op
 */
export function pintarTienda(cont, tienda, { puesto = false } = {}) {
  const sel = tienda.seleccionado;
  const recien = tienda.ultimo?.ok ? tienda.ultimo.id : null; // lo recién comprado se anima una vez
  const tarjetas = tienda.articulos.map((a, i) => {
    const es = i === tienda.sel;
    const tiene = tienda.tiene(a.id);
    const alcanza = a.precioFinal <= tienda.dinero;
    const clases = ['tarjeta', es ? 'sel' : '', tiene ? 'tiene' : '', a.id === recien ? 'recien' : '', !alcanza && !tiene && !es ? 'apagada' : ''].join(' ');
    const precio = tiene
      ? '<span class="chip tiene">En tu mochila</span>'
      : `${puesto && a.precioFinal !== a.precio ? `<s>S/ ${a.precio}</s>` : ''}<span class="chip ${alcanza ? '' : 'caro'}">S/ ${a.precioFinal}</span>`;
    return `<li class="${clases}">
      ${tiene ? '<span class="check" aria-hidden="true">✓</span>' : ''}
      ${a.id === 'linterna' && puesto ? '<span class="etiqueta-noche">Para la noche</span>' : ''}
      ${icono(a.id, es ? 88 : 72, a.nombre)}
      <strong>${esc(a.nombre)}</strong>
      <span class="precio">${precio}</span>
      <span class="corto">${esc(a.corto)}</span>
    </li>`;
  }).join('');

  const espacios = Array.from({ length: tienda.capacidad }, (_, i) => {
    const s = tienda.mochila[i];
    if (!s) return '<div class="espacio vacio" aria-label="Espacio vacío">+</div>';
    return `<div class="espacio ${s.usado ? 'usado' : ''} ${s.id === recien && !s.usado ? 'nuevo' : ''}">${icono(s.id, 60, ARTICULO[s.id].nombre)}${s.usado ? '<span class="x" aria-label="usado">✕</span>' : ''}</div>`;
  }).join('');
  const usados = tienda.mochila.filter((s) => !s.usado).length;

  const r = tienda.ultimo;
  let aviso;
  if (r && r.ok) aviso = `<div class="aviso ok">✓ ¡Comprado! ${r.reemplazo ? `Reemplazó a: ${esc(ARTICULO[r.reemplazo].nombre)}` : 'Ya está en tu mochila'}</div>`;
  else if (r && r.motivo === 'noAlcanza') aviso = `<div class="aviso mal">No te alcanza: te faltan S/ ${r.falta}. Inclina la cabeza para elegir otro.</div>`;
  else if (r && r.motivo === 'yaTienes') aviso = '<div class="aviso mal">Ya lo tienes en tu mochila.</div>';
  else if (r && r.motivo === 'lleno') aviso = '<div class="aviso mal">Tu mochila está llena. Baja la cabeza para continuar.</div>';
  else if (tienda.llena) aviso = '<div class="aviso ok">Mochila llena · baja la cabeza para continuar</div>';
  else aviso = '<div class="aviso accion">↑ Levanta la cabeza para comprar</div>';

  cont.querySelector('.t-dinero').textContent = `S/ ${tienda.dinero}`;
  cont.querySelector('.t-tarjetas').innerHTML = tarjetas;
  cont.querySelector('.t-espacios').innerHTML = espacios;
  cont.querySelector('.t-cuenta').textContent = `${usados} de ${tienda.capacidad}`;
  cont.querySelector('.t-nombre').textContent = sel.nombre;
  cont.querySelector('.t-precio').textContent = `S/ ${sel.precioFinal}`;
  cont.querySelector('.t-juego').textContent = sel.juego;
  cont.querySelector('.t-real').textContent = sel.real;
  cont.querySelector('.t-aviso').innerHTML = aviso;
}
