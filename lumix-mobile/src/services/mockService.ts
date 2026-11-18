/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/services/mockService.ts
 *
 * Servicio de simulación con datos locales para el cliente React Native:
 * - Control de estado de la mascota Lumix (Energía, Ánimo, XP, Nivel, Monedas)
 * - Registro del semáforo diario (< 45s SLA)
 * - Emisión de tickets de alerta (< 2s SLA)
 * - Comunicados unidireccionales
 */

export interface LumixState {
  energy: number;
  happiness: number;
  xp: number;
  xpMax: number;
  level: number;
  title: string;
  coins: number;
  equippedItem: string | null;
  streakDays: number;
  lastSemaforo: string | null;
}

export interface ComunicadoItem {
  id: string;
  emisor: string;
  titulo: string;
  mensaje: string;
  fecha: string;
}

class MobileMockService {
  private state: LumixState = {
    energy: 85,
    happiness: 90,
    xp: 140,
    xpMax: 200,
    level: 3,
    title: 'Amigo Confiable',
    coins: 65,
    equippedItem: 'bufanda_fenix',
    streakDays: 4,
    lastSemaforo: null,
  };

  private comunicados: ComunicadoItem[] = [
    {
      id: 'com-1',
      emisor: 'Convivencia Escolar',
      titulo: '🌟 ¡Bienvenidos a Lumix!',
      mensaje: 'Recuerda responder tu semáforo de ánimo cada mañana en menos de 45 segundos.',
      fecha: 'Hoy, 08:30 hrs',
    },
    {
      id: 'com-2',
      emisor: 'Prof. Lorena Castro',
      titulo: '📅 Jornada de Pausa Activa',
      mensaje: 'Este jueves tendremos un taller de respiración 4-7-8 en orientación.',
      fecha: 'Ayer, 16:45 hrs',
    },
  ];

  getLumixState(): LumixState {
    return { ...this.state };
  }

  interactWithLumix(action: 'feed' | 'pet' | 'hydrate' | 'breathe') {
    if (action === 'feed') {
      this.state.energy = Math.min(100, this.state.energy + 15);
      this.state.happiness = Math.min(100, this.state.happiness + 5);
      this.state.xp += 10;
      this.state.coins += 3;
    } else if (action === 'pet') {
      this.state.happiness = Math.min(100, this.state.happiness + 12);
      this.state.xp += 8;
      this.state.coins += 2;
    } else if (action === 'hydrate') {
      this.state.energy = Math.min(100, this.state.energy + 10);
      this.state.xp += 6;
      this.state.coins += 2;
    } else if (action === 'breathe') {
      this.state.happiness = Math.min(100, this.state.happiness + 20);
      this.state.energy = Math.min(100, this.state.energy + 10);
      this.state.xp += 25;
      this.state.coins += 5;
    }
    return { state: { ...this.state } };
  }

  registerSemaforo(nivel: 'verde' | 'amarillo' | 'rojo', subemocion: string) {
    this.state.lastSemaforo = new Date().toISOString();
    this.state.streakDays += 1;
    this.state.happiness = Math.min(100, this.state.happiness + 15);
    this.state.xp += 25;
    this.state.coins += 5;
    return { state: { ...this.state } };
  }

  async emitAlertTicket(motivo: string) {
    return {
      id: 'TCK-2026-' + Math.floor(100 + Math.random() * 900),
      timestamp: new Date().toISOString(),
      motivo,
      estado: 'Pendiente',
    };
  }

  getComunicados(): ComunicadoItem[] {
    return [...this.comunicados];
  }
}

export const mockService = new MobileMockService();
