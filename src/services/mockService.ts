/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/services/mockService.ts
 *
 * Servicio de simulación con datos locales en JSON para validar la FASE 1 (Front-end First):
 * - Control del estado de la mascota virtual "Lumix" (Energía, Ánimo, XP, Nivel, Monedas)
 * - Registro del Semáforo Emocional Diario (< 45s)
 * - Emisión del Botón de Alerta Socioemocional hacia la Dupla Psicosocial (Supabase o servidor local)
 * - Bandeja de Comunicados Unidireccionales
 * - Matriz de roles y padrón escolar del Colegio Fénix (Valparaíso, Chile)
 */

export interface StudentProfile {
  rut: string;
  nombre: string;
  curso: string;
  colegio: string;
  apoderadoNombre: string;
  apoderadoContacto: string;
}

export interface LumixState {
  energy: number; // 0 - 100%
  happiness: number; // 0 - 100%
  xp: number;
  xpMax: number;
  level: number;
  title: string;
  coins: number;
  equippedItem: string | null;
  lastFed: string;
  lastSemaforo: string | null;
  streakDays: number;
  // Partidas de mini-juegos del día y récord de Lumix Vuela (opcional: estados guardados antes no lo tienen)
  juegos?: RegistroJuegos;
}

export interface SemaforoRecord {
  id: string;
  rut: string;
  nivel: 'verde' | 'amarillo' | 'rojo';
  subemocion: string;
  nota?: string;
  timestamp: string;
}

import { supabaseHabilitado, supabaseMovil, supabaseWeb, SELECT_TICKET, ticketDesdeFila, mensajeError } from './supabase';
import { JuegoLumix, RegistroJuegos, PARTIDAS_CON_PREMIO, calcularPremio } from '../games/juegos';

// Fecha legible para la bandeja: "Hoy, 08:30 hrs", "Ayer, 16:45 hrs" o "10/12, 09:00 hrs"
export function fechaComunicado(iso: string): string {
  const d = new Date(iso);
  const hora = d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' hrs';
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dif = Math.round((dia(new Date()) - dia(d)) / 86400000);
  if (dif === 0) return `Hoy, ${hora}`;
  if (dif === 1) return `Ayer, ${hora}`;
  return `${d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' })}, ${hora}`;
}

export const SELECT_COMUNICADO = 'id, titulo, contenido, alcance, curso_destino, remitente_nombre, remitente_cargo, creado_en';

export function comunicadoDesdeFila(f: any, leido: boolean): Comunicado {
  const cargo: string = f.remitente_cargo ?? 'Colegio Fénix';
  return {
    id: f.id,
    emisor: f.remitente_nombre ?? 'Colegio Fénix',
    cargo: f.alcance === 'curso' && f.curso_destino && !cargo.includes(f.curso_destino) ? `${cargo} · ${f.curso_destino}` : cargo,
    titulo: f.titulo,
    mensaje: f.contenido,
    fecha: fechaComunicado(f.creado_en),
    tipo: cargo.startsWith('Convivencia') ? 'convivencia' : f.alcance === 'curso' ? 'curso' : 'general',
    leido,
  };
}

export interface AlertTicket {
  id: string; // folio visible (TCK-0001)
  uuid?: string; // id de la fila en Supabase
  recibidoEn?: string; // acuse de recibo de la consola de Convivencia (Supabase)
  estudianteRut: string;
  estudianteNombre: string;
  curso: string;
  motivo: string;
  subemocion: string;
  nivelSemaforo: 'verde' | 'amarillo' | 'rojo';
  estado: 'Pendiente' | 'En Atención' | 'Resuelto';
  prioridad: 'Alta' | 'Crítica' | 'Media';
  timestamp: string;
  duplaNotas?: string;
  atendidoPor?: string;
}

export interface Comunicado {
  id: string;
  emisor: string;
  cargo: string;
  titulo: string;
  mensaje: string;
  fecha: string;
  tipo: 'general' | 'curso' | 'urgente' | 'convivencia';
  leido: boolean;
}

export interface StoreItem {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  icono: string;
  desbloqueado: boolean;
  equipado: boolean;
}

export const PADRON_ESCOLAR_COLEGIO_FENIX: StudentProfile[] = [
  {
    rut: '21.849.201-0',
    nombre: 'Lucas Tapia González',
    curso: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Marcela González Silva',
    apoderadoContacto: '+56 9 8452 1190',
  },
  {
    rut: '21.482.901-0',
    nombre: 'Constanza Morales Araya',
    curso: '1° Medio B',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Rodrigo Morales Peña',
    apoderadoContacto: '+56 9 7611 4322',
  },
  {
    rut: '22.091.314-7',
    nombre: 'Sebastián Valenzuela Díaz',
    curso: '8° Básico A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Claudia Díaz Ruiz',
    apoderadoContacto: '+56 9 9123 7744',
  },
  {
    rut: '22.315.478-6',
    nombre: 'Valentina Rojas Fuentes',
    curso: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Paula Fuentes Muñoz',
    apoderadoContacto: '+56 9 7342 5518',
  },
  {
    rut: '22.140.663-K',
    nombre: 'Matías Herrera Castillo',
    curso: '1° Medio B',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Jorge Herrera Pinto',
    apoderadoContacto: '+56 9 6218 3047',
  },
  {
    rut: '21.931.002-1',
    nombre: 'Vicente Gallardo Palma',
    curso: '2° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Patricio Gallardo',
    apoderadoContacto: '+56 9 6554 8901',
  },
];

export const INITIAL_LUMIX_STATE: LumixState = {
  energy: 85,
  happiness: 90,
  xp: 140,
  xpMax: 200,
  level: 3,
  title: 'Amigo Confiable',
  coins: 65,
  equippedItem: 'bufanda_fenix',
  lastFed: new Date().toISOString(),
  lastSemaforo: null,
  streakDays: 4,
};

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'bufanda_fenix',
    nombre: 'Bufanda Colegio Fénix',
    descripcion: 'Bufanda institucional tejida con los colores azul y dorado del colegio.',
    precio: 20,
    icono: '🧣',
    desbloqueado: true,
    equipado: true,
  },
  {
    id: 'gorro_graduacion',
    nombre: 'Birrete de Graduación',
    descripcion: 'Un elegante gorro académico para celebrar tus avances socioemocionales.',
    precio: 40,
    icono: '🎓',
    desbloqueado: true,
    equipado: false,
  },
  {
    id: 'lentes_sol',
    nombre: 'Lentes Chill',
    descripcion: 'Lentes oscuros para mantener la calma y el estilo ante cualquier desafío.',
    precio: 35,
    icono: '🕶️',
    desbloqueado: false,
    equipado: false,
  },
  {
    id: 'capa_heroe',
    nombre: 'Capa de Superhéroe',
    descripcion: 'Para recordar que pedir ayuda y cuidar a los demás es de verdaderos héroes.',
    precio: 60,
    icono: '🦸‍♂️',
    desbloqueado: false,
    equipado: false,
  },
  {
    id: 'aureola_zen',
    nombre: 'Aureola Zen',
    descripcion: 'Símbolo de tranquilidad y respiración consciente lograda con el método 4-7-8.',
    precio: 50,
    icono: '✨',
    desbloqueado: false,
    equipado: false,
  },
];

export const COMUNICADOS_INICIALES: Comunicado[] = [
  {
    id: 'COM-001',
    emisor: 'Equipo de Convivencia Escolar',
    cargo: 'Dupla Psicosocial',
    titulo: '🌟 ¡Bienvenido a Lumix en el Colegio Fénix!',
    mensaje:
      'Tu mascota Lumix te acompañará cada día. Recuerda responder tu semáforo de ánimo cada mañana en menos de 45 segundos. Si algún día sientes angustia, pulsa el botón rojo de alerta.',
    fecha: 'Hoy, 08:30 hrs',
    tipo: 'convivencia',
    leido: true,
  },
  {
    id: 'COM-002',
    emisor: 'Prof. Lorena Castro',
    cargo: 'Profesora Jefa 1° Medio A',
    titulo: '📅 Jornada de Reflexión y Pausa Activa',
    mensaje:
      'Estimado curso: este jueves realizaremos un taller de técnicas de estudio y manejo de estrés con Lumix durante la hora de orientación. ¡Buen inicio de semana a todos!',
    fecha: 'Ayer, 16:45 hrs',
    tipo: 'curso',
    leido: false,
  },
  {
    id: 'COM-003',
    emisor: 'Dirección Colegio Fénix',
    cargo: 'Equipo Directivo',
    titulo: '📢 Protocolo de Cuidado y Canales Oficiales',
    mensaje:
      'Recordamos que esta plataforma es unidireccional para resguardar la privacidad de nuestros 600 estudiantes conforme a la Ley N° 19.628 y N° 21.430. Líneas directas en el menú de ayuda.',
    fecha: 'Hace 3 días',
    tipo: 'general',
    leido: true,
  },
];

export const LINEAS_EMERGENCIA_CHILE = [
  {
    nombre: 'Salud Responde (MINSAL Chile)',
    numero: '600 360 7777',
    descripcion: 'Atención médica y psicológica gratuita 24/7 en todo el territorio nacional.',
    gratis: true,
  },
  {
    nombre: 'Línea Libre (Fundación Para la Confianza)',
    numero: '1515',
    descripcion: 'Atención psicológica confidencial por psicólogos especializados para niños, niñas y adolescentes.',
    gratis: true,
  },
  {
    nombre: 'Fono Infancia',
    numero: '800 200 818',
    descripcion: 'Apoyo profesional para familias y cuidadores sobre crianza y bienestar infanto-juvenil.',
    gratis: true,
  },
  {
    nombre: 'Fono Familia Carabineros de Chile',
    numero: '149',
    descripcion: 'Línea de emergencia y prevención ante situaciones de vulneración o violencia intrafamiliar.',
    gratis: true,
  },
];

// Fecha local (sin hora) para comparar días del semáforo
const diaLocal = (fecha: Date) => `${fecha.getFullYear()}-${fecha.getMonth()}-${fecha.getDate()}`;

export function semaforoRespondidoHoy(state: LumixState): boolean {
  return Boolean(state.lastSemaforo) && diaLocal(new Date(state.lastSemaforo!)) === diaLocal(new Date());
}

function fueAyer(iso: string): boolean {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return diaLocal(new Date(iso)) === diaLocal(ayer);
}

// Copia los accesorios para que las compras de un estudiante no modifiquen STORE_ITEMS
const copiarTienda = (): StoreItem[] => STORE_ITEMS.map((item) => ({ ...item }));

// LocalStorage Persistence Wrapper for Mock Simulation
class MockService {
  private lumixState: LumixState = { ...INITIAL_LUMIX_STATE };
  private currentStudent: StudentProfile = PADRON_ESCOLAR_COLEGIO_FENIX[0];
  private comunicados: Comunicado[] = [...COMUNICADOS_INICIALES];
  private storeItems: StoreItem[] = copiarTienda();
  private semaforoHistory: SemaforoRecord[] = [
    {
      id: 'sem-01',
      rut: PADRON_ESCOLAR_COLEGIO_FENIX[0].rut,
      nivel: 'verde',
      subemocion: 'Ánimo Personal / General',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'sem-02',
      rut: PADRON_ESCOLAR_COLEGIO_FENIX[0].rut,
      nivel: 'amarillo',
      subemocion: 'Evaluaciones y Estudios',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];

  constructor() {
    this.loadState();
  }

  // Cada estudiante tiene su propia mascota y tienda guardadas bajo su RUT
  private storageKeys() {
    const rut = this.currentStudent.rut;
    return {
      pet: `lumix_pet_state_${rut}`,
      store: `lumix_store_items_${rut}`,
    };
  }

  private loadState() {
    this.lumixState = { ...INITIAL_LUMIX_STATE };
    this.storeItems = copiarTienda();
    try {
      const keys = this.storageKeys();
      const saved = localStorage.getItem(keys.pet);
      if (saved) {
        this.lumixState = JSON.parse(saved);
      }
      const savedStore = localStorage.getItem(keys.store);
      if (savedStore) {
        this.storeItems = JSON.parse(savedStore);
      }
    } catch {
      // fallback in-memory
    }
  }

  private saveState() {
    try {
      const keys = this.storageKeys();
      localStorage.setItem(keys.pet, JSON.stringify(this.lumixState));
      localStorage.setItem(keys.store, JSON.stringify(this.storeItems));
    } catch {
      // ignore
    }
  }

  getStudent(): StudentProfile {
    return this.currentStudent;
  }

  setStudentByRut(rut: string): boolean {
    const found = PADRON_ESCOLAR_COLEGIO_FENIX.find((s) => s.rut === rut);
    if (found) {
      this.currentStudent = found;
      this.loadState();
      return true;
    }
    return false;
  }

  getLumixState(): LumixState {
    return { ...this.lumixState };
  }

  // Interacciones con la mascota (Alimentar, Cariño, Hidratar, Respiración)
  interactWithLumix(action: 'feed' | 'pet' | 'hydrate' | 'breathe'): {
    state: LumixState;
    message: string;
    xpGained: number;
    coinsGained: number;
  } {
    let xpGained = 5;
    let coinsGained = 2;
    let message = '';

    if (action === 'feed') {
      this.lumixState.energy = Math.min(100, this.lumixState.energy + 15);
      this.lumixState.happiness = Math.min(100, this.lumixState.happiness + 5);
      message = '¡Ñam ñam! Lumix disfrutó su colación saludable (+15 Energía).';
      xpGained = 10;
      coinsGained = 3;
    } else if (action === 'pet') {
      this.lumixState.happiness = Math.min(100, this.lumixState.happiness + 12);
      message = '¡A Lumix le encanta tu compañía y cariño! (+12 Ánimo).';
      xpGained = 8;
      coinsGained = 2;
    } else if (action === 'hydrate') {
      this.lumixState.energy = Math.min(100, this.lumixState.energy + 10);
      message = '¡Agüita fresca para el cuerpo y la mente! (+10 Energía).';
      xpGained = 6;
      coinsGained = 2;
    } else if (action === 'breathe') {
      this.lumixState.happiness = Math.min(100, this.lumixState.happiness + 20);
      this.lumixState.energy = Math.min(100, this.lumixState.energy + 10);
      message = '¡Excelente pausa de calma consciente con Lumix! (+20 Ánimo).';
      xpGained = 25;
      coinsGained = 5;
    }

    // Add XP & level check
    this.addXp(xpGained);
    this.lumixState.coins += coinsGained;
    this.saveState();

    return {
      state: { ...this.lumixState },
      message,
      xpGained,
      coinsGained,
    };
  }

  // Mini-juegos: entrega monedas, XP y ánimo, solo en las primeras partidas del día de cada juego (PARTIDAS_CON_PREMIO)
  registrarJuego(juego: JuegoLumix, puntaje: number): { state: LumixState; message: string; recompensado: boolean; record: boolean } {
    const hoy = diaLocal(new Date());
    const previo = this.lumixState.juegos;
    const registro: RegistroJuegos =
      previo && previo.fecha === hoy ? { ...previo } : { fecha: hoy, vuelo: 0, memorice: 0, recordVuelo: previo?.recordVuelo ?? 0 };
    const record = juego === 'vuelo' && puntaje > registro.recordVuelo;
    if (record) registro.recordVuelo = puntaje;

    const recompensado = registro[juego] < PARTIDAS_CON_PREMIO;
    let message = '¡Bien jugado! Ya ganaste los premios de hoy en este juego; puedes seguir jugando por diversión.';
    if (recompensado) {
      registro[juego] += 1;
      const p = calcularPremio(juego, puntaje);
      this.lumixState.happiness = Math.min(100, this.lumixState.happiness + p.animo);
      this.addXp(p.xp);
      this.lumixState.coins += p.monedas;
      message = `¡Lumix lo pasó genial jugando contigo! +${p.monedas} 🪙 · +${p.xp} XP · +${p.animo} Ánimo`;
    }
    this.lumixState.juegos = registro;
    this.saveState();
    return { state: { ...this.lumixState }, message, recompensado, record };
  }

  // Registro del Semáforo Emocional Diario (< 45s)
  // Se puede responder varias veces al día (editar), pero la racha y las recompensas cuentan una vez por día.
  registerSemaforo(nivel: 'verde' | 'amarillo' | 'rojo', subemocion: string, nota?: string): SemaforoRecord {
    const record: SemaforoRecord = {
      id: 'sem-' + Date.now(),
      rut: this.currentStudent.rut,
      nivel,
      subemocion,
      nota,
      timestamp: new Date().toISOString(),
    };

    this.semaforoHistory.unshift(record);

    if (!semaforoRespondidoHoy(this.lumixState)) {
      const anterior = this.lumixState.lastSemaforo;
      // Racha: sigue si el último check-in fue ayer (o si no hay registro previo); si no, parte de nuevo
      this.lumixState.streakDays = !anterior || fueAyer(anterior) ? this.lumixState.streakDays + 1 : 1;

      // Gamification rewards (+15 Ánimo, +25 XP, +5 Monedas)
      this.lumixState.happiness = Math.min(100, this.lumixState.happiness + 15);
      this.lumixState.energy = Math.min(100, this.lumixState.energy + 10);
      this.addXp(25);
      this.lumixState.coins += 5;
    }

    this.lumixState.lastSemaforo = record.timestamp;
    this.saveState();
    return record;
  }

  private addXp(amount: number) {
    this.lumixState.xp += amount;
    while (this.lumixState.xp >= this.lumixState.xpMax) {
      this.lumixState.xp -= this.lumixState.xpMax;
      this.lumixState.level += 1;
      this.lumixState.xpMax = Math.round(this.lumixState.xpMax * 1.3);
      this.lumixState.coins += 15; // Bonus coins on level up

      const titles = [
        'Principiante Feliz',
        'Compañero Atento',
        'Amigo Confiable',
        'Guardián de la Calma',
        'Maestro de la Convivencia',
        'Embajador Fénix',
      ];
      this.lumixState.title = titles[Math.min(titles.length - 1, this.lumixState.level - 1)];
    }
  }

  // Tienda
  getStoreItems(): StoreItem[] {
    return [...this.storeItems];
  }

  buyOrEquipItem(itemId: string): { success: boolean; message: string; state: LumixState } {
    const item = this.storeItems.find((i) => i.id === itemId);
    if (!item) return { success: false, message: 'Accesorio no encontrado', state: { ...this.lumixState } };

    if (!item.desbloqueado) {
      if (this.lumixState.coins < item.precio) {
        return {
          success: false,
          message: `Necesitas ${item.precio} monedas Lumix. Tienes ${this.lumixState.coins}.`,
          state: { ...this.lumixState },
        };
      }
      this.lumixState.coins -= item.precio;
      item.desbloqueado = true;
    }

    // Toggle equip
    if (this.lumixState.equippedItem === itemId) {
      this.lumixState.equippedItem = null;
      item.equipado = false;
    } else {
      this.storeItems.forEach((i) => (i.equipado = false));
      this.lumixState.equippedItem = itemId;
      item.equipado = true;
    }

    this.saveState();
    return {
      success: true,
      message: item.equipado ? `¡Has equipado ${item.nombre}!` : `Has desequipado ${item.nombre}.`,
      state: { ...this.lumixState },
    };
  }

  // Comunicados
  getComunicados(): Comunicado[] {
    return [...this.comunicados];
  }

  markComunicadoAsRead(id: string) {
    const found = this.comunicados.find((c) => c.id === id);
    if (found) {
      found.leido = true;
    }
    if (supabaseHabilitado) {
      const leidos = this.comunicadosLeidos();
      leidos.add(id);
      try {
        localStorage.setItem(this.claveLeidos(), JSON.stringify([...leidos]));
      } catch {
        // sin almacenamiento: queda marcado solo en memoria
      }
    }
  }

  // Lo leído se guarda en este dispositivo (la tabla comunicados no registra lecturas por estudiante)
  private claveLeidos() {
    return `lumix_comunicados_leidos_${this.currentStudent.rut}`;
  }

  private comunicadosLeidos(): Set<string> {
    try {
      return new Set(JSON.parse(localStorage.getItem(this.claveLeidos()) ?? '[]'));
    } catch {
      return new Set();
    }
  }

  // Bandeja del estudiante desde Supabase. RLS entrega solo los comunicados generales
  // y los dirigidos a su curso; sin Supabase se usan los comunicados de ejemplo.
  async cargarComunicados(): Promise<Comunicado[]> {
    if (!supabaseHabilitado) return this.getComunicados();
    const { data, error } = await supabaseMovil!
      .from('comunicados')
      .select(SELECT_COMUNICADO)
      .order('creado_en', { ascending: false })
      .limit(30);
    if (error) throw new Error(mensajeError(error));
    const leidos = this.comunicadosLeidos();
    this.comunicados = (data ?? []).map((f) => comunicadoDesdeFila(f, leidos.has(f.id)));
    return this.getComunicados();
  }

  // Publica un comunicado desde el Portal Web (docente, directivo o convivencia).
  // Supabase fija el remitente y, si es docente, lo limita a su propio curso.
  // Devuelve cuánto tardó en quedar guardado (ms).
  async publicarComunicado(titulo: string, contenido: string, alcance: 'curso' | 'general', cursoDestino?: string): Promise<number> {
    if (!supabaseHabilitado) return 0;
    const { data: sesion } = await supabaseWeb!.auth.getUser();
    if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar al portal.');
    const inicio = performance.now();
    const { error } = await supabaseWeb!.from('comunicados').insert({
      titulo: titulo.trim().slice(0, 120),
      contenido: contenido.trim().slice(0, 2000),
      alcance,
      curso_destino: alcance === 'curso' ? cursoDestino ?? null : null,
      remitente_id: sesion.user.id,
    });
    if (error) throw new Error(mensajeError(error));
    return Math.round(performance.now() - inicio);
  }

  // Guarda el check-in en Supabase (tabla checkins_emocionales; por RLS solo lo lee Convivencia Escolar).
  // Se envían el color, la situación y el curso; la nota personal queda solo en este dispositivo.
  // Sin Supabase no hace nada: el check-in queda local como antes.
  async enviarCheckin(nivel: 'verde' | 'amarillo' | 'rojo', subemocion: string): Promise<void> {
    if (!supabaseHabilitado) return;
    const { data: sesion } = await supabaseMovil!.auth.getUser();
    if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar con tu RUT.');
    const { error } = await supabaseMovil!.from('checkins_emocionales').insert({
      usuario_id: sesion.user.id,
      curso: this.currentStudent.curso,
      color: nivel,
      sub_emocion: subemocion.slice(0, 200),
    });
    if (error) throw new Error(mensajeError(error));
  }

  // Emite la alerta. Con Supabase queda guardada en PostgreSQL y llega a la consola por Realtime;
  // sin Supabase se envía al servidor local. Si falla, se informa el error: nunca se inventa un folio.
  async emitAlertTicket(motivo: string, subemocion: string = 'General'): Promise<AlertTicket> {
    if (supabaseHabilitado) {
      const { data: sesion } = await supabaseMovil!.auth.getUser();
      if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar con tu RUT.');
      const { data, error } = await supabaseMovil!
        .from('tickets_alerta')
        .insert({
          estudiante_id: sesion.user.id,
          motivo: motivo.slice(0, 500),
          subemocion,
          nivel_semaforo: 'rojo',
          prioridad: 'Crítica',
        })
        .select(SELECT_TICKET)
        .single();
      if (error || !data) throw new Error(mensajeError(error));
      return ticketDesdeFila(data);
    }

    const response = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estudianteRut: this.currentStudent.rut,
        estudianteNombre: this.currentStudent.nombre,
        curso: this.currentStudent.curso,
        motivo,
        subemocion,
        nivelSemaforo: 'rojo',
        prioridad: 'Crítica',
      }),
    });
    if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);
    const data = await response.json();
    if (!data.ticket) throw new Error('El servidor no devolvió el ticket');
    return data.ticket as AlertTicket;
  }
}

export const mockService = new MockService();
