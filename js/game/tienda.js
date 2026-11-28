// Huaico Rush · lógica de la tienda inicial y del puesto de abastecimiento (sin DOM).
// La mochila es una lista de espacios: [{ id: 'casco', usado: false }, ...]

import { ARTICULOS, ARTICULO } from './articulos.js?v=5';

export class Tienda {
  /**
   * @param {{ dinero:number, mochila?:Array<{id:string, usado:boolean}>, capacidad?:number,
   *           multiplicador?:number, ids?:string[] }} op
   *   multiplicador: 1 en la tienda inicial, 1.5 en el puesto (precios de emergencia)
   *   ids: qué artículos se venden (por defecto, los 7)
   */
  constructor({ dinero, mochila = [], capacidad = 3, multiplicador = 1, ids = null }) {
    this.dinero = dinero;
    this.mochila = mochila.map((s) => ({ ...s }));
    this.capacidad = capacidad;
    this.multiplicador = multiplicador;
    const lista = ids ? ids.map((id) => ARTICULO[id]).filter(Boolean) : ARTICULOS;
    this.articulos = lista.map((a) => ({ ...a, precioFinal: Math.ceil(a.precio * multiplicador) }));
    this.sel = 0;
    this.ultimo = null; // resultado de la última compra (para mostrar el mensaje)
  }

  get seleccionado() { return this.articulos[this.sel]; }

  mover(paso) {
    const n = this.articulos.length;
    this.sel = (this.sel + paso + n) % n;
    this.ultimo = null;
  }

  tiene(id) { return this.mochila.some((s) => s.id === id && !s.usado); }

  /** Espacio libre, o el primer espacio usado/roto que se puede reemplazar. */
  _espacio() {
    if (this.mochila.length < this.capacidad) return { tipo: 'libre' };
    const i = this.mochila.findIndex((s) => s.usado);
    return i >= 0 ? { tipo: 'reemplaza', i } : null;
  }

  /** true cuando los 3 espacios tienen algo sin usar: ya no se puede comprar más. */
  get llena() { return this._espacio() === null; }

  comprar() {
    const a = this.seleccionado;
    if (this.tiene(a.id)) return (this.ultimo = { ok: false, motivo: 'yaTienes' });
    if (a.precioFinal > this.dinero) return (this.ultimo = { ok: false, motivo: 'noAlcanza', falta: a.precioFinal - this.dinero });
    const e = this._espacio();
    if (!e) return (this.ultimo = { ok: false, motivo: 'lleno' });
    this.dinero -= a.precioFinal;
    let reemplazo = null;
    if (e.tipo === 'libre') this.mochila.push({ id: a.id, usado: false });
    else { reemplazo = this.mochila[e.i].id; this.mochila[e.i] = { id: a.id, usado: false }; }
    return (this.ultimo = { ok: true, motivo: 'comprado', id: a.id, reemplazo });
  }
}

/**
 * Elige los artículos del puesto: pocos (3) y, si lo que viene es la noche, siempre la linterna.
 * No ofrece lo que el jugador ya tiene sin usar.
 */
export function articulosPuesto({ cantidad = 3, forzar = [], mochila = [], rnd = Math.random }) {
  const tiene = (id) => mochila.some((s) => s.id === id && !s.usado);
  const elegidos = forzar.filter((id) => !tiene(id));
  const resto = ARTICULOS.map((a) => a.id).filter((id) => !tiene(id) && !elegidos.includes(id));
  for (let i = resto.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [resto[i], resto[j]] = [resto[j], resto[i]]; }
  while (elegidos.length < cantidad && resto.length) elegidos.push(resto.shift());
  return elegidos;
}
