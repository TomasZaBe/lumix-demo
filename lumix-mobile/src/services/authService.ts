/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/services/authService.ts
 *
 * Login por RUT para Estudiantes y Apoderados (sin pedir correo a menores de edad).
 * Padrón de demostración: los mismos datos de prueba que la demo web.
 * La sesión se guarda en el dispositivo con AsyncStorage para no pedir login en cada apertura.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MobileUser {
  rut: string;
  nombre: string;
  rol: 'estudiante' | 'apoderado';
  curso?: string;
  pupiloRut?: string;
  pupiloNombre?: string;
  pupiloCurso?: string;
  colegio: string;
}

const COLEGIO = 'Colegio Fénix - Valparaíso';
const SESSION_KEY = 'lumix_mobile_session';

const PADRON_MOVIL: {
  estudiantes: Array<MobileUser & { pin: string }>;
  apoderados: Array<MobileUser & { clave: string }>;
} = {
  estudiantes: [
    { rut: '21.849.201-4', nombre: 'Lucas Tapia González', rol: 'estudiante', curso: '1° Medio A', colegio: COLEGIO, pin: '1234' },
    { rut: '21.482.901-3', nombre: 'Constanza Morales Araya', rol: 'estudiante', curso: '1° Medio B', colegio: COLEGIO, pin: '1234' },
    { rut: '22.091.314-K', nombre: 'Sebastián Valenzuela Díaz', rol: 'estudiante', curso: '8° Básico A', colegio: COLEGIO, pin: '1234' },
  ],
  apoderados: [
    {
      rut: '14.821.903-5',
      nombre: 'Marcela González Silva',
      rol: 'apoderado',
      pupiloRut: '21.849.201-4',
      pupiloNombre: 'Lucas Tapia González',
      pupiloCurso: '1° Medio A',
      colegio: COLEGIO,
      clave: 'fenix2026',
    },
    {
      rut: '15.390.112-8',
      nombre: 'Claudia Díaz Ruiz',
      rol: 'apoderado',
      pupiloRut: '22.091.314-K',
      pupiloNombre: 'Sebastián Valenzuela Díaz',
      pupiloCurso: '8° Básico A',
      colegio: COLEGIO,
      clave: 'fenix2026',
    },
  ],
};

// Accesos de un toque que muestra la pantalla de login
export const ACCESOS_DEMO = [
  { etiqueta: '🧑‍🎓 Lucas Tapia (1° Medio A)', rut: '21.849.201-4', secreto: '1234', tipo: 'estudiante' as const },
  { etiqueta: '🧑‍🎓 Constanza Morales (1° Medio B)', rut: '21.482.901-3', secreto: '1234', tipo: 'estudiante' as const },
  { etiqueta: '👩‍👦 Marcela González (apoderada de Lucas)', rut: '14.821.903-5', secreto: 'fenix2026', tipo: 'apoderado' as const },
];

// "21.849.201-4", "218492014" y "21849201-4" se consideran el mismo RUT
const normalizarRut = (rut: string) => rut.replace(/[.\-\s]/g, '').toUpperCase();

// Quita los datos secretos antes de guardar o devolver el usuario
function sinSecretos(u: MobileUser & { pin?: string; clave?: string }): MobileUser {
  const { pin, clave, ...user } = u;
  return user;
}

export type LoginResult = { success: true; user: MobileUser } | { success: false; error: string };

class MobileAuthService {
  loginMobile(rut: string, secret: string, tipo: 'estudiante' | 'apoderado'): LoginResult {
    const buscado = normalizarRut(rut);

    if (tipo === 'estudiante') {
      const found = PADRON_MOVIL.estudiantes.find((e) => normalizarRut(e.rut) === buscado);
      if (!found) return { success: false, error: 'RUT no encontrado en el Padrón Escolar del Colegio Fénix.' };
      if (found.pin !== secret.trim()) return { success: false, error: 'PIN de acceso incorrecto (Demo: 1234).' };
      return this.guardar(sinSecretos(found));
    }

    const found = PADRON_MOVIL.apoderados.find((a) => normalizarRut(a.rut) === buscado);
    if (!found) return { success: false, error: 'RUT de apoderado no registrado en el sistema.' };
    if (found.clave !== secret.trim()) return { success: false, error: 'Clave incorrecta (Demo: fenix2026).' };
    return this.guardar(sinSecretos(found));
  }

  private guardar(user: MobileUser): LoginResult {
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user)).catch(() => {});
    return { success: true, user };
  }

  async restoreSession(): Promise<MobileUser | null> {
    try {
      const saved = await AsyncStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as MobileUser) : null;
    } catch {
      return null;
    }
  }

  async logout() {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {
      // sin almacenamiento disponible: la sesión solo vivía en memoria
    }
  }

  // RUT del estudiante cuya mascota corresponde mostrar: el propio, o el pupilo del apoderado
  rutEstudianteDe(user: MobileUser): string | undefined {
    if (user.rol === 'estudiante') return user.rut;
    return user.pupiloRut ?? PADRON_MOVIL.apoderados.find((a) => a.rut === user.rut)?.pupiloRut;
  }
}

export const authService = new MobileAuthService();
