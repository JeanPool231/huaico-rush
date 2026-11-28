// Huaico Rush · temas de música por escenario (3 opciones cada uno, para elegir).
// Formato de los patrones: ver js/audio/musica.js. 16 pasos = 1 compás.

const rep = (txt, n) => Array(n).fill(txt).join(' ');
/** Rasgueo con el mismo acorde en los pasos marcados con X. */
const rasgueo = (ritmo, acorde) => ritmo.split(' ').map((p) => (p === 'X' ? acorde : '.')).join(' ');

const Am = 'A3+C4+E4', G = 'G3+B3+D4', C = 'C4+E4+G4', E = 'E3+G#3+B3', Em = 'E3+G3+B3', D = 'D3+F#3+A3';
const Dm = 'D3+F3+A3', Bb = 'Bb2+D3+F3', F = 'F3+A3+C4', Cm = 'C3+Eb3+G3', Ab = 'Ab2+C3+Eb3', Eb = 'Eb3+G3+Bb3', Gm = 'G2+Bb2+D3';

export const TEMAS = {
  barrio: [
    {
      id: 'barrio-andina',
      nombre: 'Huida andina',
      describe: 'Quena y charango sobre un bombo constante. Suena a sierra peruana, con urgencia pero sin agobiar: buena para aprender los gestos.',
      bpm: 112,
      pistas: [
        { inst: 'bombo', patron: 'x . . . x . . . x . . . x . x .' },
        { inst: 'sonajas', patron: '. . x . . . x . . . x . . . x x' },
        { inst: 'charango', patron: [Am, G, C, Am].map((a) => rasgueo('X . X X . X . X X . X X . X . X', a)).join(' ') },
        { inst: 'bajo', patron: 'A2 - - - . . A2 . E2 - - - . . E2 . G2 - - - . . G2 . D2 - - - . . D2 . C2 - - - . . C2 . G2 - - - . . G2 . A2 - - - . . A2 . E2 - - - E2 . . .' },
        { inst: 'quena', patron: 'E5 - - D5 C5 - A4 - C5 - D5 - E5 - - - G5 - E5 - D5 - C5 - D5 - - - . . . . E5 - - D5 C5 - A4 - G4 - A4 - C5 - - - A4 - - - - - - - . . . . . . . .' },
      ],
    },
    {
      id: 'barrio-lluvia',
      nombre: 'Tensión de lluvia',
      describe: 'Bajo insistente, cuerdas cortas y lluvia de fondo. Más cinematográfico: transmite peligro que se acerca.',
      bpm: 124,
      pistas: [
        { inst: 'lluvia', patron: 'x ' + rep('-', 63) },
        { inst: 'bombo', patron: 'x . . . . . . . x . . . . . . .' },
        { inst: 'charchas', patron: rep('x', 16), vol: 0.6 },
        { inst: 'bajo', patron: rep('D2 . D2 .', 4) + ' ' + rep('Bb1 . Bb1 .', 4) + ' ' + rep('F2 . F2 .', 4) + ' ' + rep('C2 . C2 .', 4) },
        { inst: 'cuerdas', patron: [Dm, Bb, F, C].map((a) => rasgueo('. . X . . . X . . . X . . X . X', a)).join(' ') },
        { inst: 'campana', patron: 'A5 . . . . . . . F5 . . . E5 . . . D5 . . . . . . . . . . . . . . . C5 . . . . . . . E5 . . . G5 . . . A5 . . . . . . . . . . . . . . .', vol: 0.7 },
      ],
    },
    {
      id: 'barrio-chip',
      nombre: 'Urgencia 8 bits',
      describe: 'Estilo videojuego clásico: arpegios rápidos y melodía cuadrada. Divertido y enérgico, menos serio.',
      bpm: 144,
      pistas: [
        { inst: 'bombo', patron: 'x . . . . . . . x . x . . . . .' },
        { inst: 'caja', patron: '. . . . x . . . . . . . x . . .' },
        { inst: 'arpegio', patron: [['E4', 'G4', 'B4', 'E5'], ['C4', 'E4', 'G4', 'C5'], ['D4', 'F#4', 'A4', 'D5'], ['B3', 'D#4', 'F#4', 'B4']].map((n) => rep(n.join(' '), 4)).join(' ') },
        { inst: 'bajo', patron: 'E2 . E2 . E3 . E2 . E2 . E2 . E3 . E2 . C2 . C2 . C3 . C2 . C2 . C2 . C3 . C2 . D2 . D2 . D3 . D2 . D2 . D2 . D3 . D2 . B1 . B1 . B2 . B1 . B1 . B1 . B2 . B1 .' },
        { inst: 'chip', patron: 'B4 - E5 - G5 - F#5 E5 D5 - E5 - B4 - - - C5 - E5 - G5 - A5 G5 E5 - - - . . . . D5 - F#5 - A5 - G5 F#5 E5 - F#5 - D5 - - - D#5 - F#5 - B5 - - - A5 - G5 - F#5 - - -' },
      ],
    },
  ],
  carretera: [
    {
      id: 'carretera-huayno',
      nombre: 'Huayno acelerado',
      describe: 'Ritmo de huayno a toda velocidad: quena rápida y charango. Mantiene la identidad andina del barrio, pero con más tempo.',
      bpm: 150,
      pistas: [
        { inst: 'bombo', patron: 'x . . . x . . . x . . . x . . .' },
        { inst: 'sonajas', patron: rep('x', 16), vol: 0.7 },
        { inst: 'charango', patron: [Am, C, G, Am].map((a) => rasgueo('X . X X X . X X X . X X X . X X', a)).join(' ') },
        { inst: 'bajo', patron: 'A2 . . . E2 . . . A2 . . . E2 . . . C2 . . . G2 . . . C2 . . . G2 . . . G2 . . . D2 . . . G2 . . . D2 . . . A2 . . . E2 . . . A2 . . . A2 . . .' },
        { inst: 'quena', patron: 'A4 - C5 D5 E5 - D5 C5 D5 - C5 A4 G4 - A4 - C5 - D5 E5 G5 - E5 D5 E5 - D5 C5 A4 - - - D5 - E5 G5 A5 - G5 E5 D5 - E5 D5 C5 - D5 - E5 - D5 C5 A4 - G4 - A4 - - - . . . .' },
      ],
    },
    {
      id: 'carretera-persecucion',
      nombre: 'Persecución',
      describe: 'Bajo en corcheas, batería de rock y cuerdas tensas. Sensación de carrera contra el tiempo, como una película de acción.',
      bpm: 152,
      pistas: [
        { inst: 'bombo', patron: 'x . . . x . . . x . . . x . . .' },
        { inst: 'caja', patron: '. . . . x . . . . . . . x . . x' },
        { inst: 'charchas', patron: 'x . x . x . x . x . x . x . x .' },
        { inst: 'bajo', patron: rep('E2 . E2 . E3 . E2 .', 2) + ' ' + rep('C2 . C2 . C3 . C2 .', 2) + ' ' + rep('D2 . D2 . D3 . D2 .', 2) + ' ' + rep('B1 . B1 . B2 . B1 .', 2) },
        { inst: 'cuerdas', patron: [Em, C, D, 'B2+D#3+F#3'].map((a) => rasgueo('X . . X . . X . . . X . X . . .', a)).join(' ') },
        { inst: 'sierra', patron: 'E5 . E5 . G5 . E5 . B5 - - - A5 - G5 - E5 . E5 . G5 . E5 . C6 - B5 - A5 - G5 - F#5 . F#5 . A5 . F#5 . D6 - - - C6 - B5 - B5 - - - A5 - - - G5 - - - F#5 - - -', vol: 0.8 },
      ],
    },
    {
      id: 'carretera-rio',
      nombre: 'Río desbordado',
      describe: 'Arpegios que corren como agua y un colchón suave. Rápido pero fluido: menos estrés, más sensación de movimiento.',
      bpm: 132,
      pistas: [
        { inst: 'lluvia', patron: 'x ' + rep('-', 63), vol: 0.6 },
        { inst: 'bombo', patron: 'x . . . . . . . x . . . . . . .' },
        { inst: 'charchas', patron: '. . x . . . x . . . x . . . x .' },
        { inst: 'arpegio', patron: [['D4', 'F4', 'A4', 'D5'], ['Bb3', 'D4', 'F4', 'Bb4'], ['F4', 'A4', 'C5', 'F5'], ['C4', 'E4', 'G4', 'C5']].map(([a, b, c, d]) => rep(`${a} ${b} ${c} ${d} ${c} ${b}`, 2) + ` ${a} ${b} ${c} ${d}`).join(' ') },
        { inst: 'colchon', patron: [Dm, Bb, F, C].map((a) => a + ' ' + rep('-', 15)).join(' ') },
        { inst: 'bajo', patron: 'D2 - - - - - - - D2 - - - - - - - Bb1 - - - - - - - Bb1 - - - - - - - F2 - - - - - - - F2 - - - - - - - C2 - - - - - - - C2 - - - - - - -' },
      ],
    },
  ],
  noche: [
    {
      id: 'noche-sombras',
      nombre: 'Sombras',
      describe: 'Lento y oscuro: un colchón grave, un latido y campanas sueltas con lluvia. Mucho suspenso, poca energía.',
      bpm: 84,
      pistas: [
        { inst: 'lluvia', patron: 'x ' + rep('-', 63) },
        { inst: 'colchon', patron: [Dm, Bb, Gm, 'A2+C#3+E3'].map((a) => a + ' ' + rep('-', 15)).join(' ') },
        { inst: 'bombo', patron: 'x . . x . . . . . . . . . . . .', vol: 0.8 },
        { inst: 'campana', patron: 'A5 . . . . . . . . . . . . . . . F5 . . . . . . . . . . . . . . . . . . . . . . . G5 . . . . . . . E5 . . . . . . . . . . . . . . .' },
      ],
    },
    {
      id: 'noche-pulso',
      nombre: 'Pulso nocturno',
      describe: 'Bajo sintético que palpita y acordes disonantes. Tenso y moderno, como un thriller: no deja relajarse.',
      bpm: 118,
      pistas: [
        { inst: 'bombo', patron: 'x . . . . . x . . . x . . . . .' },
        { inst: 'charchas', patron: rep('x', 16), vol: 0.45 },
        { inst: 'bajoPulso', patron: rep('A1 . A1 . A1 . A1 . A1 . A1 . Bb1 . A1 .', 2) + ' ' + rep('F1 . F1 . F1 . F1 . F1 . F1 . E1 . F1 .', 2) },
        { inst: 'cuerdas', patron: '. . . . A4+Bb4 . . . . . . . . . . . . . . . . . . . . . . . A4+Bb4 . . . . . . . F4+Gb4 . . . . . . . . . . . . . . . . . . . . . . . E4+F4 . . .', vol: 1.2 },
        { inst: 'quena', patron: 'E4 - - - - - - - F4 - - - - - - - E4 - - - - - - - . . . . . . . . C4 - - - - - - - Db4 - - - - - - - C4 - - - - - - - . . . . . . . .', vol: 0.8 },
      ],
    },
    {
      id: 'noche-tormenta',
      nombre: 'Tormenta',
      describe: 'Arpegios agresivos, batería fuerte y truenos cada cierto tiempo. El más intenso de los tres: ideal si la noche debe ser el clímax.',
      bpm: 128,
      pistas: [
        { inst: 'trueno', patron: 'x ' + rep('.', 127) },
        { inst: 'bombo', patron: 'x . . . x . . . x . . . x . x .' },
        { inst: 'caja', patron: '. . . . x . . . . . . . x . . .' },
        { inst: 'charchas', patron: 'x . x . x . x . x . x . x . x x', vol: 0.7 },
        { inst: 'sierra', patron: [['C4', 'Eb4', 'G4', 'C5'], ['Ab3', 'C4', 'Eb4', 'Ab4'], ['Eb4', 'G4', 'Bb4', 'Eb5'], ['G3', 'B3', 'D4', 'G4']].map((n) => rep(n.join(' '), 4)).join(' '), vol: 0.9 },
        { inst: 'bajo', patron: rep('C2 . C2 C2 . C2 . C2', 2) + ' ' + rep('Ab1 . Ab1 Ab1 . Ab1 . Ab1', 2) + ' ' + rep('Eb2 . Eb2 Eb2 . Eb2 . Eb2', 2) + ' ' + rep('G1 . G1 G1 . G1 . G1', 2) },
        { inst: 'colchon', patron: [Cm, Ab, Eb, 'G2+B2+D3'].map((a) => a + ' ' + rep('-', 15)).join(' '), vol: 0.8 },
      ],
    },
  ],
};
