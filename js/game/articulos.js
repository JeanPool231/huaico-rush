// Huaico Rush · artículos de la mochila de emergencia
// "juego": qué hace en el juego · "real": para qué sirve en la vida real (concientización).
// Los textos "real" son consejos generales: confirmarlos con INDECI / CENEPRED antes de entregar.

export const ARTICULOS = [
  { id: 'linterna', nombre: 'Linterna', precio: 15, corto: 'Ves más lejos de noche',
    juego: 'En el escenario de noche ves mucho más lejos y los obstáculos aparecen a tiempo.',
    real: 'Los huaicos suelen cortar la luz. Lleva linterna y pilas de repuesto.' },
  { id: 'casco', nombre: 'Casco', precio: 15, corto: 'Aguanta 1 golpe',
    juego: 'Funciona como escudo: absorbe un golpe y se rompe.',
    real: 'Protege tu cabeza de piedras y objetos que caen o arrastra el lodo.' },
  { id: 'botiquin', nombre: 'Botiquín', precio: 10, corto: 'Empiezas con +1 vida',
    juego: 'Te da una vida extra apenas empieza la carrera.',
    real: 'Sirve para atender heridas leves mientras llega la ayuda.' },
  { id: 'radio', nombre: 'Radio a pilas', precio: 12, corto: 'Avisa qué obstáculos vienen',
    juego: 'Muestra alertas de los obstáculos que vienen, con más anticipación.',
    real: 'Te mantiene informado de las alertas aunque no haya luz ni señal.' },
  { id: 'silbato', nombre: 'Silbato', precio: 8, corto: 'Atrae animales cercanos',
    juego: 'Los animales de los carriles vecinos vienen hacia ti.',
    real: 'Se escucha más lejos que tu voz: úsalo para pedir auxilio.' },
  { id: 'botas', nombre: 'Botas de jebe', precio: 10, corto: 'El lodo no te frena',
    juego: 'Los charcos de lodo ya no te frenan.',
    real: 'Calzado cerrado e impermeable para caminar entre lodo y escombros.' },
  { id: 'agua', nombre: 'Agua y comida', precio: 5, corto: 'Más dinero por fase',
    juego: 'Ganas S/ 1 extra por cada fase completada.',
    real: 'Agua y alimentos no perecibles para resistir las primeras 72 horas.' },
];

export const ARTICULO = Object.fromEntries(ARTICULOS.map((a) => [a.id, a]));
