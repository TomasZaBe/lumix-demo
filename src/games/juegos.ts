/**
 * Lógica de los mini-juegos de Lumix, sin interfaz (la usan la app y la demo web).
 *
 * - "Lumix Vuela": Lumix vuela entre lápices; cada toque lo impulsa hacia arriba.
 * - "Memorice de emociones": unir cada emoji con el nombre de su emoción.
 *
 * Las recompensas (monedas, XP, ánimo) las entrega mockService.registrarJuego, con un límite diario.
 */

// ---------------------------------------------------------------------------
// Lumix Vuela
// ---------------------------------------------------------------------------

// Coordenadas del mundo del juego; la pantalla lo escala al ancho disponible
export const MUNDO = {
  ancho: 300,
  alto: 420,
  suelo: 392, // desde aquí hacia abajo está el pasto
  lumixX: 78,
  lumixRadio: 15, // radio de choque (algo menor que el dibujo, para que sea justo)
  gravedad: 1250, // px/s²
  impulso: -390, // px/s al tocar
  velocidadBase: 120, // px/s de avance de los lápices
  anchoLapiz: 46,
  hueco: 132, // espacio libre entre el lápiz de arriba y el de abajo
  separacion: 178, // distancia horizontal entre pares de lápices
};

export type FaseVuelo = 'listo' | 'jugando' | 'fin';

export interface Lapiz {
  id: number;
  x: number;
  huecoY: number; // borde superior del espacio libre
  contado: boolean;
}

export interface EstadoVuelo {
  fase: FaseVuelo;
  y: number;
  vy: number;
  lapices: Lapiz[];
  puntaje: number;
  tiempo: number;
  siguienteId: number;
}

export function crearVuelo(): EstadoVuelo {
  return { fase: 'listo', y: MUNDO.alto * 0.42, vy: 0, lapices: [], puntaje: 0, tiempo: 0, siguienteId: 1 };
}

function nuevoLapiz(id: number, x: number): Lapiz {
  const margen = 46;
  const huecoY = margen + Math.random() * (MUNDO.suelo - MUNDO.hueco - margen * 2);
  return { id, x, huecoY, contado: false };
}

// Un toque: en "listo" empieza la partida; en "jugando" impulsa a Lumix
export function aletear(e: EstadoVuelo): EstadoVuelo {
  if (e.fase === 'fin') return e;
  if (e.fase === 'listo') {
    return { ...e, fase: 'jugando', vy: MUNDO.impulso, lapices: [nuevoLapiz(1, MUNDO.ancho + 40)], siguienteId: 2 };
  }
  return { ...e, vy: MUNDO.impulso };
}

// Avanza la simulación dt segundos. Devuelve un estado nuevo (no modifica el anterior).
export function avanzarVuelo(e: EstadoVuelo, dtSeg: number): EstadoVuelo {
  if (e.fase === 'listo') {
    // Lumix flota en su lugar mientras espera el primer toque
    const t = e.tiempo + dtSeg;
    return { ...e, tiempo: t, y: MUNDO.alto * 0.42 + Math.sin(t * 3) * 6 };
  }
  if (e.fase === 'fin') return e;

  const dt = Math.min(dtSeg, 1 / 30); // si el celular se traba, no "teletransportar" a Lumix
  const velocidad = MUNDO.velocidadBase + Math.min(e.puntaje, 20) * 3; // se acelera un poco
  let vy = e.vy + MUNDO.gravedad * dt;
  let y = e.y + vy * dt;
  if (y < MUNDO.lumixRadio) {
    y = MUNDO.lumixRadio;
    vy = 0;
  }

  let puntaje = e.puntaje;
  let siguienteId = e.siguienteId;
  let lapices = e.lapices
    .map((l) => ({ ...l, x: l.x - velocidad * dt }))
    .filter((l) => l.x + MUNDO.anchoLapiz > -10);

  for (const l of lapices) {
    if (!l.contado && l.x + MUNDO.anchoLapiz < MUNDO.lumixX - MUNDO.lumixRadio) {
      l.contado = true;
      puntaje += 1;
    }
  }
  const ultimo = lapices[lapices.length - 1];
  if (!ultimo || ultimo.x < MUNDO.ancho - MUNDO.separacion) {
    lapices = [...lapices, nuevoLapiz(siguienteId, (ultimo ? ultimo.x : MUNDO.ancho) + MUNDO.separacion)];
    siguienteId += 1;
  }

  const choca =
    y + MUNDO.lumixRadio >= MUNDO.suelo ||
    lapices.some((l) => {
      const dentroX = MUNDO.lumixX + MUNDO.lumixRadio > l.x + 4 && MUNDO.lumixX - MUNDO.lumixRadio < l.x + MUNDO.anchoLapiz - 4;
      const fueraHueco = y - MUNDO.lumixRadio < l.huecoY || y + MUNDO.lumixRadio > l.huecoY + MUNDO.hueco;
      return dentroX && fueraHueco;
    });

  return {
    ...e,
    fase: choca ? 'fin' : 'jugando',
    y: choca ? Math.min(y, MUNDO.suelo - MUNDO.lumixRadio) : y,
    vy,
    lapices,
    puntaje,
    tiempo: e.tiempo + dt,
    siguienteId,
  };
}

// Mensajes de ánimo al terminar: equivocarse también es parte de aprender
export const FRASES_VUELO = [
  'Equivocarse es parte de aprender. ¡Otra vez!',
  'Respira hondo y vuelve a intentarlo con calma.',
  'Cada intento te hace un poco mejor.',
  'Lumix está orgulloso de que no te rindas.',
  'Ir a tu ritmo también es avanzar.',
];

// ---------------------------------------------------------------------------
// Memorice de emociones
// ---------------------------------------------------------------------------

export interface Emocion {
  id: string;
  nombre: string;
  emoji: string;
  frase: string;
}

export const EMOCIONES: Emocion[] = [
  { id: 'alegria', nombre: 'Alegría', emoji: '😊', frase: 'Compartir lo que te alegra la hace más grande.' },
  { id: 'calma', nombre: 'Calma', emoji: '😌', frase: 'Respirar lento le dice a tu cuerpo que está a salvo.' },
  { id: 'enojo', nombre: 'Enojo', emoji: '😠', frase: 'Sentir enojo es normal; hacer una pausa antes de actuar ayuda.' },
  { id: 'tristeza', nombre: 'Tristeza', emoji: '😢', frase: 'Estar triste no es debilidad; hablarlo con alguien alivia.' },
  { id: 'miedo', nombre: 'Miedo', emoji: '😨', frase: 'El miedo te cuida; pedir ayuda es de valientes.' },
  { id: 'carino', nombre: 'Cariño', emoji: '🤗', frase: 'Un gesto amable puede cambiarle el día a alguien.' },
];

export interface CartaMemorice {
  clave: string; // única por carta
  emocionId: string;
  tipo: 'emoji' | 'nombre';
}

// 12 cartas: por cada emoción, una con el emoji y otra con el nombre, en orden aleatorio
export function barajarMemorice(): CartaMemorice[] {
  const cartas: CartaMemorice[] = EMOCIONES.flatMap((e) => [
    { clave: `${e.id}-emoji`, emocionId: e.id, tipo: 'emoji' as const },
    { clave: `${e.id}-nombre`, emocionId: e.id, tipo: 'nombre' as const },
  ]);
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

export const emocionPorId = (id: string) => EMOCIONES.find((e) => e.id === id)!;

// ---------------------------------------------------------------------------
// Recompensas
// ---------------------------------------------------------------------------

export type JuegoLumix = 'vuelo' | 'memorice';

// Partidas por día que dan recompensa en cada juego (después se puede seguir jugando, sin premio)
export const PARTIDAS_CON_PREMIO = 3;

export interface RegistroJuegos {
  fecha: string; // día local (AAAA-M-D)
  vuelo: number;
  memorice: number;
  recordVuelo: number;
}

export interface Premio {
  monedas: number;
  xp: number;
  animo: number;
}

// Vuelo: según los lápices superados. Memorice: fijo, con bono si se resolvió en pocos intentos.
export function calcularPremio(juego: JuegoLumix, puntaje: number): Premio {
  if (juego === 'vuelo') {
    if (puntaje <= 0) return { monedas: 1, xp: 3, animo: 3 };
    return { monedas: Math.min(10, 2 + Math.floor(puntaje / 3)), xp: Math.min(30, 5 + puntaje * 2), animo: 8 };
  }
  // En memorice el puntaje son los intentos: 6 es perfecto
  const bono = puntaje <= 9 ? 4 : puntaje <= 13 ? 2 : 0;
  return { monedas: 4 + bono, xp: 20, animo: 10 };
}

// Mismo formato de día que usa mockService
const diaDeHoy = () => {
  const f = new Date();
  return `${f.getFullYear()}-${f.getMonth()}-${f.getDate()}`;
};

// Cuántas partidas con premio le quedan hoy en ese juego
export function premiosRestantes(registro: RegistroJuegos | undefined, juego: JuegoLumix): number {
  if (!registro || registro.fecha !== diaDeHoy()) return PARTIDAS_CON_PREMIO;
  return Math.max(0, PARTIDAS_CON_PREMIO - registro[juego]);
}
