/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/services/mockService.ts
 *
 * Estado de la demo en el celular (equivalente a src/services/mockService.ts de la demo web):
 * - Mascota Lumix por estudiante (Energía, Ánimo, XP, Nivel, Monedas), guardada bajo su RUT
 * - Semáforo diario: se puede editar en el día; racha y recompensas cuentan una vez por día
 * - Tienda de accesorios por estudiante
 * - Comunicados unidireccionales
 * - Tickets de alerta: a Supabase si está configurado; si no, al servidor de la demo (server.ts)
 * - Chat con Lumix: al servidor (server.ts), que guarda la clave de Gemini
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchConTimeout } from '../config';
import { supabase, mensajeError } from '../supabase';
import { JuegoLumix, RegistroJuegos, PARTIDAS_CON_PREMIO, calcularPremio } from '../games/juegos';

// Fecha legible para la bandeja: "Hoy, 08:30 hrs", "Ayer, 16:45 hrs" o "10/12, 09:00 hrs"
function fechaComunicado(iso: string): string {
  const d = new Date(iso);
  const dosDigitos = (n: number) => String(n).padStart(2, '0');
  const hora = `${dosDigitos(d.getHours())}:${dosDigitos(d.getMinutes())} hrs`;
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dif = Math.round((dia(new Date()) - dia(d)) / 86400000);
  if (dif === 0) return `Hoy, ${hora}`;
  if (dif === 1) return `Ayer, ${hora}`;
  return `${dosDigitos(d.getDate())}/${dosDigitos(d.getMonth() + 1)}, ${hora}`;
}

function comunicadoDesdeFila(f: any, leido: boolean): Comunicado {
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

export interface StudentProfile {
  rut: string;
  nombre: string;
  curso: string;
  apoderadoNombre: string;
}

export interface LumixState {
  energy: number;
  happiness: number;
  xp: number;
  xpMax: number;
  level: number;
  title: string;
  coins: number;
  equippedItem: string | null;
  lastSemaforo: string | null;
  streakDays: number;
  // Partidas de mini-juegos del día y récord de Lumix Vuela (opcional: estados guardados antes no lo tienen)
  juegos?: RegistroJuegos;
}

export type NivelSemaforo = 'verde' | 'amarillo' | 'rojo';
export type AccionLumix = 'feed' | 'pet' | 'hydrate' | 'breathe';

export interface AlertTicket {
  id: string;
  estudianteNombre: string;
  curso: string;
  prioridad: string;
  motivo: string;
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

const COLEGIO = 'Colegio Fénix - Valparaíso';

export const PADRON_ESCOLAR: StudentProfile[] = [
  { rut: '21.849.201-0', nombre: 'Lucas Tapia González', curso: '1° Medio A', apoderadoNombre: 'Marcela González Silva' },
  { rut: '21.482.901-0', nombre: 'Constanza Morales Araya', curso: '1° Medio B', apoderadoNombre: 'Rodrigo Morales Peña' },
  { rut: '22.091.314-7', nombre: 'Sebastián Valenzuela Díaz', curso: '8° Básico A', apoderadoNombre: 'Claudia Díaz Ruiz' },
  { rut: '22.315.478-6', nombre: 'Valentina Rojas Fuentes', curso: '1° Medio A', apoderadoNombre: 'Paula Fuentes Muñoz' },
  { rut: '22.140.663-K', nombre: 'Matías Herrera Castillo', curso: '1° Medio B', apoderadoNombre: 'Jorge Herrera Pinto' },
];

const INITIAL_LUMIX_STATE: LumixState = {
  energy: 85,
  happiness: 90,
  xp: 140,
  xpMax: 200,
  level: 3,
  title: 'Amigo Confiable',
  coins: 65,
  equippedItem: 'bufanda_fenix',
  lastSemaforo: null,
  streakDays: 4,
};

const STORE_ITEMS: StoreItem[] = [
  { id: 'bufanda_fenix', nombre: 'Bufanda Colegio Fénix', descripcion: 'Bufanda institucional con los colores azul y dorado del colegio.', precio: 20, icono: '🧣', desbloqueado: true, equipado: true },
  { id: 'gorro_graduacion', nombre: 'Birrete de Graduación', descripcion: 'Para celebrar tus avances socioemocionales.', precio: 40, icono: '🎓', desbloqueado: true, equipado: false },
  { id: 'lentes_sol', nombre: 'Lentes Chill', descripcion: 'Para mantener la calma y el estilo ante cualquier desafío.', precio: 35, icono: '🕶️', desbloqueado: false, equipado: false },
  { id: 'capa_heroe', nombre: 'Capa de Superhéroe', descripcion: 'Pedir ayuda y cuidar a los demás es de verdaderos héroes.', precio: 60, icono: '🦸', desbloqueado: false, equipado: false },
  { id: 'aureola_zen', nombre: 'Aureola Zen', descripcion: 'Tranquilidad lograda con la respiración 4-7-8.', precio: 50, icono: '✨', desbloqueado: false, equipado: false },
];

const COMUNICADOS_INICIALES: Comunicado[] = [
  {
    id: 'COM-001',
    emisor: 'Equipo de Convivencia Escolar',
    cargo: 'Dupla Psicosocial',
    titulo: '🌟 ¡Bienvenido a Lumix en el Colegio Fénix!',
    mensaje: 'Tu mascota Lumix te acompañará cada día. Recuerda responder tu semáforo de ánimo cada mañana en menos de 45 segundos. Si algún día sientes angustia, pulsa el botón rojo de alerta.',
    fecha: 'Hoy, 08:30 hrs',
    tipo: 'convivencia',
    leido: true,
  },
  {
    id: 'COM-002',
    emisor: 'Prof. Lorena Castro',
    cargo: 'Profesora Jefa 1° Medio A',
    titulo: '📅 Jornada de Reflexión y Pausa Activa',
    mensaje: 'Estimado curso: este jueves realizaremos un taller de técnicas de estudio y manejo de estrés con Lumix durante la hora de orientación. ¡Buen inicio de semana a todos!',
    fecha: 'Ayer, 16:45 hrs',
    tipo: 'curso',
    leido: false,
  },
  {
    id: 'COM-003',
    emisor: 'Dirección Colegio Fénix',
    cargo: 'Equipo Directivo',
    titulo: '📢 Protocolo de Cuidado y Canales Oficiales',
    mensaje: 'Recordamos que esta plataforma es unidireccional para resguardar la privacidad de nuestros 600 estudiantes conforme a la Ley N° 19.628 y N° 21.430. Líneas directas en el menú de ayuda.',
    fecha: 'Hace 3 días',
    tipo: 'general',
    leido: true,
  },
];

export const LINEAS_EMERGENCIA_CHILE = [
  { nombre: 'Salud Responde (MINSAL)', numero: '600 360 7777', descripcion: 'Atención médica y psicológica gratuita 24/7.' },
  { nombre: 'Línea Libre (Fundación Para la Confianza)', numero: '1515', descripcion: 'Atención psicológica confidencial para niños, niñas y adolescentes.' },
  { nombre: 'Fono Infancia', numero: '800 200 818', descripcion: 'Apoyo profesional para familias y cuidadores.' },
  { nombre: 'Fono Familia Carabineros', numero: '149', descripcion: 'Emergencias por vulneración o violencia intrafamiliar.' },
];

const TITULOS = [
  'Principiante Feliz',
  'Compañero Atento',
  'Amigo Confiable',
  'Guardián de la Calma',
  'Maestro de la Convivencia',
  'Embajador Fénix',
];

// Fecha local (sin hora) para comparar días del semáforo
const diaLocal = (fecha: Date) => `${fecha.getFullYear()}-${fecha.getMonth()}-${fecha.getDate()}`;

export function semaforoRespondidoHoy(state: LumixState): boolean {
  return state.lastSemaforo !== null && diaLocal(new Date(state.lastSemaforo)) === diaLocal(new Date());
}

function fueAyer(iso: string): boolean {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return diaLocal(new Date(iso)) === diaLocal(ayer);
}

// Mismas señales de riesgo que usa el servidor; se aplican aquí si el servidor no responde
export function detectarCrisis(mensaje: string): boolean {
  const m = mensaje.toLowerCase();
  return ['suicid', 'morir', 'matar', 'cortar', 'nadie me quiere', 'no aguanto mas', 'no aguanto más'].some((s) =>
    m.includes(s)
  );
}

const copiarTienda = (): StoreItem[] => STORE_ITEMS.map((item) => ({ ...item }));

class MobileMockService {
  private student: StudentProfile = PADRON_ESCOLAR[0];
  private state: LumixState = { ...INITIAL_LUMIX_STATE };
  private storeItems: StoreItem[] = copiarTienda();
  private comunicados: Comunicado[] = COMUNICADOS_INICIALES.map((c) => ({ ...c }));
  private historialSemaforo: Array<{ nivel: NivelSemaforo; subemocion: string; nota?: string; timestamp: string }> = [];

  private keys() {
    return { pet: `lumix_pet_state_${this.student.rut}`, store: `lumix_store_items_${this.student.rut}` };
  }

  // Activa al estudiante y carga su mascota y tienda guardadas en el dispositivo.
  // Si el RUT no está en el padrón de la demo (cuenta creada solo en Supabase), usa el nombre y curso de su sesión.
  async setStudentByRut(rut: string, datosSesion?: { nombre: string; curso?: string }): Promise<boolean> {
    const found =
      PADRON_ESCOLAR.find((s) => s.rut === rut) ??
      (datosSesion
        ? { rut, nombre: datosSesion.nombre, curso: datosSesion.curso ?? 'Sin curso', apoderadoNombre: 'Sin apoderado registrado' }
        : undefined);
    if (!found) return false;
    this.student = found;
    this.state = { ...INITIAL_LUMIX_STATE };
    this.storeItems = copiarTienda();
    try {
      const keys = this.keys();
      const [pet, store] = await Promise.all([AsyncStorage.getItem(keys.pet), AsyncStorage.getItem(keys.store)]);
      if (pet) this.state = JSON.parse(pet);
      if (store) this.storeItems = JSON.parse(store);
    } catch {
      // sin almacenamiento: se usa el estado inicial en memoria
    }
    return true;
  }

  private save() {
    const keys = this.keys();
    AsyncStorage.multiSet([
      [keys.pet, JSON.stringify(this.state)],
      [keys.store, JSON.stringify(this.storeItems)],
    ]).catch(() => {});
  }

  getStudent(): StudentProfile {
    return this.student;
  }

  getLumixState(): LumixState {
    return { ...this.state };
  }

  private addXp(amount: number) {
    this.state.xp += amount;
    while (this.state.xp >= this.state.xpMax) {
      this.state.xp -= this.state.xpMax;
      this.state.level += 1;
      this.state.xpMax = Math.round(this.state.xpMax * 1.3);
      this.state.coins += 15; // bonus por subir de nivel
      this.state.title = TITULOS[Math.min(TITULOS.length - 1, this.state.level - 1)];
    }
  }

  interactWithLumix(action: AccionLumix): { state: LumixState; message: string } {
    const efectos: Record<AccionLumix, { energy: number; happiness: number; xp: number; coins: number; message: string }> = {
      feed: { energy: 15, happiness: 5, xp: 10, coins: 3, message: '¡Ñam ñam! Lumix disfrutó su colación saludable (+15 Energía).' },
      pet: { energy: 0, happiness: 12, xp: 8, coins: 2, message: '¡A Lumix le encanta tu compañía y cariño! (+12 Ánimo).' },
      hydrate: { energy: 10, happiness: 0, xp: 6, coins: 2, message: '¡Agüita fresca para el cuerpo y la mente! (+10 Energía).' },
      breathe: { energy: 10, happiness: 20, xp: 25, coins: 5, message: '¡Excelente pausa de calma consciente con Lumix! (+20 Ánimo).' },
    };
    const e = efectos[action];
    this.state.energy = Math.min(100, this.state.energy + e.energy);
    this.state.happiness = Math.min(100, this.state.happiness + e.happiness);
    this.addXp(e.xp);
    this.state.coins += e.coins;
    this.save();
    return { state: this.getLumixState(), message: e.message };
  }

  // Mini-juegos: entrega monedas, XP y ánimo, solo en las primeras partidas del día de cada juego (PARTIDAS_CON_PREMIO)
  registrarJuego(juego: JuegoLumix, puntaje: number): { state: LumixState; message: string; recompensado: boolean; record: boolean } {
    const hoy = diaLocal(new Date());
    const previo = this.state.juegos;
    const registro: RegistroJuegos =
      previo && previo.fecha === hoy ? { ...previo } : { fecha: hoy, vuelo: 0, memorice: 0, recordVuelo: previo?.recordVuelo ?? 0 };
    const record = juego === 'vuelo' && puntaje > registro.recordVuelo;
    if (record) registro.recordVuelo = puntaje;

    const recompensado = registro[juego] < PARTIDAS_CON_PREMIO;
    let message = '¡Bien jugado! Ya ganaste los premios de hoy en este juego; puedes seguir jugando por diversión.';
    if (recompensado) {
      registro[juego] += 1;
      const p = calcularPremio(juego, puntaje);
      this.state.happiness = Math.min(100, this.state.happiness + p.animo);
      this.addXp(p.xp);
      this.state.coins += p.monedas;
      message = `¡Lumix lo pasó genial jugando contigo! +${p.monedas} 🪙 · +${p.xp} XP · +${p.animo} Ánimo`;
    }
    this.state.juegos = registro;
    this.save();
    return { state: { ...this.state }, message, recompensado, record };
  }

  // Devuelve true si este registro dio recompensas (primer check-in del día)
  registerSemaforo(nivel: NivelSemaforo, subemocion: string, nota?: string): boolean {
    // Recompensas, racha y nota personal quedan en este dispositivo; el registro del colegio lo envía enviarCheckin
    this.historialSemaforo.unshift({ nivel, subemocion, nota, timestamp: new Date().toISOString() });
    const primeraVezHoy = !semaforoRespondidoHoy(this.state);
    if (primeraVezHoy) {
      const anterior = this.state.lastSemaforo;
      this.state.streakDays = !anterior || fueAyer(anterior) ? this.state.streakDays + 1 : 1;
      this.state.happiness = Math.min(100, this.state.happiness + 15);
      this.state.energy = Math.min(100, this.state.energy + 10);
      this.addXp(25);
      this.state.coins += 5;
    }
    this.state.lastSemaforo = new Date().toISOString();
    this.save();
    return primeraVezHoy;
  }

  // Guarda el check-in en Supabase (tabla checkins_emocionales; por RLS solo lo lee Convivencia Escolar).
  // Se envían el color, la situación y el curso; la nota personal no sale del celular.
  async enviarCheckin(nivel: NivelSemaforo, subemocion: string): Promise<void> {
    if (!supabase) return;
    const { data: sesion } = await supabase.auth.getUser();
    if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar con tu RUT.');
    const { error } = await supabase.from('checkins_emocionales').insert({
      usuario_id: sesion.user.id,
      curso: this.student.curso,
      color: nivel,
      sub_emocion: subemocion.slice(0, 200),
    });
    if (error) throw new Error(mensajeError(error));
  }

  getStoreItems(): StoreItem[] {
    return this.storeItems.map((i) => ({ ...i }));
  }

  buyOrEquipItem(itemId: string): { success: boolean; message: string; state: LumixState } {
    const item = this.storeItems.find((i) => i.id === itemId);
    if (!item) return { success: false, message: 'Accesorio no encontrado', state: this.getLumixState() };

    if (!item.desbloqueado) {
      if (this.state.coins < item.precio) {
        return {
          success: false,
          message: `Necesitas ${item.precio} monedas Lumix. Tienes ${this.state.coins}.`,
          state: this.getLumixState(),
        };
      }
      this.state.coins -= item.precio;
      item.desbloqueado = true;
    }

    if (this.state.equippedItem === itemId) {
      this.state.equippedItem = null;
      item.equipado = false;
    } else {
      this.storeItems.forEach((i) => (i.equipado = false));
      this.state.equippedItem = itemId;
      item.equipado = true;
    }

    this.save();
    return {
      success: true,
      message: item.equipado ? `¡Has equipado ${item.nombre}!` : `Has desequipado ${item.nombre}.`,
      state: this.getLumixState(),
    };
  }

  getComunicados(): Comunicado[] {
    return this.comunicados.map((c) => ({ ...c }));
  }

  markComunicadoAsRead(id: string) {
    const found = this.comunicados.find((c) => c.id === id);
    if (found) found.leido = true;
    if (supabase) {
      // Lo leído se guarda en el dispositivo (la tabla comunicados no registra lecturas por estudiante)
      const leidos = this.comunicados.filter((c) => c.leido).map((c) => c.id);
      AsyncStorage.setItem(this.claveLeidos(), JSON.stringify(leidos)).catch(() => undefined);
    }
  }

  private claveLeidos() {
    return `lumix_comunicados_leidos_${this.student.rut}`;
  }

  // Bandeja desde Supabase. RLS entrega al estudiante los comunicados generales y los de su curso;
  // al apoderado, los generales y los del curso de su pupilo. Sin Supabase se usan los de ejemplo.
  async cargarComunicados(): Promise<Comunicado[]> {
    if (!supabase) return this.getComunicados();
    const { data, error } = await supabase
      .from('comunicados')
      .select('id, titulo, contenido, alcance, curso_destino, remitente_nombre, remitente_cargo, creado_en')
      .order('creado_en', { ascending: false })
      .limit(30);
    if (error) throw new Error(mensajeError(error));
    let leidos = new Set<string>();
    try {
      leidos = new Set(JSON.parse((await AsyncStorage.getItem(this.claveLeidos())) ?? '[]'));
    } catch {
      // sin almacenamiento: todos aparecen como no leídos
    }
    this.comunicados = (data ?? []).map((f) => comunicadoDesdeFila(f, leidos.has(f.id)));
    return this.getComunicados();
  }

  // Envía el ticket a la Dupla Psicosocial. Si el servidor no responde, lanza un error:
  // la app nunca debe mostrar una alerta como enviada si no llegó.
  async emitAlertTicket(motivo: string): Promise<AlertTicket> {
    if (supabase) {
      const { data: sesion } = await supabase.auth.getUser();
      if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar con tu RUT.');
      const { data, error } = await supabase
        .from('tickets_alerta')
        .insert({
          estudiante_id: sesion.user.id,
          motivo: motivo.slice(0, 500),
          subemocion: 'Alerta Socioemocional',
          nivel_semaforo: 'rojo',
          prioridad: 'Crítica',
        })
        .select('folio, motivo, prioridad')
        .single();
      if (error || !data) throw new Error(mensajeError(error));
      return {
        id: `TCK-${String(data.folio).padStart(4, '0')}`,
        estudianteNombre: this.student.nombre,
        curso: this.student.curso,
        prioridad: data.prioridad,
        motivo: data.motivo,
      };
    }

    const response = await fetchConTimeout('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estudianteRut: this.student.rut,
        estudianteNombre: this.student.nombre,
        curso: this.student.curso,
        motivo,
        subemocion: 'Alerta Socioemocional',
        nivelSemaforo: 'rojo',
        prioridad: 'Crítica',
      }),
    });
    if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);
    const data = await response.json();
    if (!data.ticket) throw new Error('Respuesta sin ticket');
    return data.ticket as AlertTicket;
  }

  // Chat con Lumix (Gemini en el servidor). Si el servidor no responde, contesta localmente
  // y mantiene la sugerencia del Botón de Alerta cuando el mensaje tiene señales de riesgo.
  async chat(
    message: string,
    history: Array<{ sender: 'user' | 'lumix'; text: string }>
  ): Promise<{ reply: string; suggestAlert: boolean }> {
    try {
      const response = await fetchConTimeout(
        '/api/lumix/chat',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            history,
            petState: { energy: this.state.energy, happiness: this.state.happiness, level: this.state.level },
          }),
        },
        20000
      );
      const data = await response.json();
      return {
        reply: data.reply || 'Estoy aquí contigo. Respira hondo y tómate tu tiempo.',
        suggestAlert: Boolean(data.suggestAlert) || detectarCrisis(message),
      };
    } catch {
      return {
        reply:
          'Te escucho con todo mi corazón 🦛. Ahora no logro conectarme, pero recuerda que no tienes que cargar con todo tú solo. Respira profundo, toma un vasito de agua, y si necesitas apoyo usa el botón de alerta o llama a Línea Libre (1515).',
        suggestAlert: detectarCrisis(message),
      };
    }
  }

  get colegio() {
    return COLEGIO;
  }
}

export const mockService = new MobileMockService();
