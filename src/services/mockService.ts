/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/services/mockService.ts
 *
 * Servicio de simulación con datos locales en JSON para validar la FASE 1 (Front-end First):
 * - Control del estado de la mascota virtual "Lumix" (Energía, Ánimo, XP, Nivel, Monedas)
 * - Registro del Semáforo Emocional Diario (< 45s)
 * - Emisión del Botón de Alerta Socioemocional (< 2s SLA hacia Dupla Psicosocial)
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
}

export interface SemaforoRecord {
  id: string;
  rut: string;
  nivel: 'verde' | 'amarillo' | 'rojo';
  subemocion: string;
  nota?: string;
  timestamp: string;
}

export interface AlertTicket {
  id: string;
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
    rut: '21.849.201-4',
    nombre: 'Lucas Tapia González',
    curso: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Marcela González Silva',
    apoderadoContacto: '+56 9 8452 1190',
  },
  {
    rut: '21.482.901-3',
    nombre: 'Constanza Morales Araya',
    curso: '1° Medio B',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Rodrigo Morales Peña',
    apoderadoContacto: '+56 9 7611 4322',
  },
  {
    rut: '22.091.314-K',
    nombre: 'Sebastián Valenzuela Díaz',
    curso: '8° Básico A',
    colegio: 'Colegio Fénix - Valparaíso',
    apoderadoNombre: 'Claudia Díaz Ruiz',
    apoderadoContacto: '+56 9 9123 7744',
  },
  {
    rut: '21.931.002-8',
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
  }

  // Enviar ticket al backend con SLA < 2 segundos
  async emitAlertTicket(motivo: string, subemocion: string = 'General'): Promise<AlertTicket> {
    const payload = {
      estudianteRut: this.currentStudent.rut,
      estudianteNombre: this.currentStudent.nombre,
      curso: this.currentStudent.curso,
      motivo,
      subemocion,
      nivelSemaforo: 'rojo',
      prioridad: 'Crítica',
    };

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.ticket) return data.ticket;
    } catch (e) {
      console.warn('Backend ticket call failed, generating fallback mock ticket:', e);
    }

    // Fallback ticket
    const fallbackTicket: AlertTicket = {
      id: `TCK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      estudianteRut: this.currentStudent.rut,
      estudianteNombre: this.currentStudent.nombre,
      curso: this.currentStudent.curso,
      motivo,
      subemocion,
      nivelSemaforo: 'rojo',
      estado: 'Pendiente',
      prioridad: 'Crítica',
      timestamp: new Date().toISOString(),
    };
    return fallbackTicket;
  }
}

export const mockService = new MockService();
