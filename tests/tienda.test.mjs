// Pruebas de la tienda y del puesto (sin navegador).
// Ejecutar con:  node tests/tienda.test.mjs

import { Tienda, articulosPuesto } from '../js/game/tienda.js';
import { ARTICULOS } from '../js/game/articulos.js';

let fallas = 0;
const ok = (cond, msg) => {
  if (cond) console.log('  ok  ', msg);
  else { console.error('  FALLA', msg); fallas++; }
};
const elegir = (t, id) => { t.sel = t.articulos.findIndex((a) => a.id === id); };

console.log('Tienda inicial');
let t = new Tienda({ dinero: 30 });
ok(t.articulos.length === 7, 'vende los 7 artículos');
elegir(t, 'casco');
let r = t.comprar();
ok(r.ok && t.dinero === 15 && t.tiene('casco'), 'comprar el casco descuenta S/ 15');
r = t.comprar();
ok(!r.ok && r.motivo === 'yaTienes' && t.dinero === 15, 'no deja comprar dos veces lo mismo');
elegir(t, 'botiquin'); t.comprar();
elegir(t, 'radio');
r = t.comprar();
ok(!r.ok && r.motivo === 'noAlcanza' && r.falta === 7, 'avisa cuánto falta si no alcanza (S/ 7)');
elegir(t, 'agua'); r = t.comprar();
ok(r.ok && t.dinero === 0 && t.llena, 'con 3 artículos la mochila queda llena');
t.dinero = 100;
elegir(t, 'silbato');
r = t.comprar();
ok(!r.ok && r.motivo === 'lleno', 'con la mochila llena no se puede comprar más');

console.log('Moverse por la tienda');
t = new Tienda({ dinero: 30 });
t.mover(-1);
ok(t.sel === 6, 'a la izquierda desde el primero va al último');
t.mover(1);
ok(t.sel === 0, 'a la derecha desde el último vuelve al primero');

console.log('Puesto de abastecimiento');
const mochila = [{ id: 'casco', usado: true }, { id: 'botiquin', usado: true }, { id: 'agua', usado: false }];
const p = new Tienda({ dinero: 41, mochila, multiplicador: 1.5, ids: ['linterna', 'casco', 'botas'] });
ok(p.articulos.map((a) => a.precioFinal).join() === '23,23,15', 'precios de emergencia ×1,5 redondeados hacia arriba (23, 23, 15)');
ok(!p.llena, 'la mochila con cosas usadas no cuenta como llena');
elegir(p, 'linterna');
r = p.comprar();
ok(r.ok && r.reemplazo === 'casco' && p.dinero === 18, 'la linterna reemplaza al casco roto');
ok(mochila[0].id === 'casco', 'la mochila original no se modifica (el puesto trabaja con una copia)');

console.log('Qué ofrece el puesto');
let semilla = 5;
const rnd = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
const ids = articulosPuesto({ cantidad: 3, forzar: ['linterna'], mochila: [{ id: 'agua', usado: false }], rnd });
ok(ids.length === 3 && ids[0] === 'linterna', 'antes de la noche siempre ofrece la linterna');
ok(!ids.includes('agua'), 'no ofrece lo que ya tienes sin usar');
ok(new Set(ids).size === 3 && ids.every((id) => ARTICULOS.some((a) => a.id === id)), 'ofrece 3 artículos distintos y válidos');

console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
process.exitCode = fallas ? 1 : 0;
