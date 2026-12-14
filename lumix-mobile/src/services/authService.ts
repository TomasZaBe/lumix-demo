/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/services/authService.ts
 *
 * Login por RUT para Estudiantes, Apoderados y Funcionarios (Dupla Psicosocial y docentes).
 * Los menores no entregan correo: la cuenta de Supabase se identifica por el RUT.
 * - Con Supabase configurado: el RUT y la contraseña se validan en Supabase Auth, el rol se lee de la
 *   tabla perfiles (cargada desde el padrón escolar) y el token queda cifrado con expo-secure-store.
 * - Sin Supabase: se valida contra el padrón local de la demo (los mismos datos que la demo web).
 * El perfil (nombre, curso) se guarda con AsyncStorage para mostrarlo al abrir la app sin conexión.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, supabaseHabilitado, correoDesdeRut, mensajeError } from '../supabase';
import { validarRut, validarClave } from '../utils/rut';

export interface MobileUser {
  rut: string;
  nombre: string;
  rol: 'estudiante' | 'apoderado' | 'docente' | 'convivencia';
  curso?: string;
  cargo?: string; // solo funcionarios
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
    { rut: '21.849.201-0', nombre: 'Lucas Tapia González', rol: 'estudiante', curso: '1° Medio A', colegio: COLEGIO, pin: 'lumix1234' },
    { rut: '21.482.901-0', nombre: 'Constanza Morales Araya', rol: 'estudiante', curso: '1° Medio B', colegio: COLEGIO, pin: 'lumix1234' },
    { rut: '22.091.314-7', nombre: 'Sebastián Valenzuela Díaz', rol: 'estudiante', curso: '8° Básico A', colegio: COLEGIO, pin: 'lumix1234' },
    { rut: '22.315.478-6', nombre: 'Valentina Rojas Fuentes', rol: 'estudiante', curso: '1° Medio A', colegio: COLEGIO, pin: 'lumix1234' },
    { rut: '22.140.663-K', nombre: 'Matías Herrera Castillo', rol: 'estudiante', curso: '1° Medio B', colegio: COLEGIO, pin: 'lumix1234' },
  ],
  apoderados: [
    {
      rut: '14.821.903-6',
      nombre: 'Marcela González Silva',
      rol: 'apoderado',
      pupiloRut: '21.849.201-0',
      pupiloNombre: 'Lucas Tapia González',
      pupiloCurso: '1° Medio A',
      colegio: COLEGIO,
      clave: 'fenix2026',
    },
    {
      rut: '15.390.112-0',
      nombre: 'Claudia Díaz Ruiz',
      rol: 'apoderado',
      pupiloRut: '22.091.314-7',
      pupiloNombre: 'Sebastián Valenzuela Díaz',
      pupiloCurso: '8° Básico A',
      colegio: COLEGIO,
      clave: 'fenix2026',
    },
  ],
};

export type TipoIngreso = 'estudiante' | 'apoderado' | 'funcionario';

const CARGO: Record<'docente' | 'convivencia', string> = {
  docente: 'Docente',
  convivencia: 'Dupla Psicosocial / Convivencia Escolar',
};

// Accesos de un toque que muestra la pantalla de login (cada pestaña muestra los suyos)
export const ACCESOS_DEMO: Array<{ etiqueta: string; rut: string; secreto: string; tipo: TipoIngreso }> = [
  { etiqueta: '🧑‍🎓 Lucas Tapia (1° Medio A)', rut: '21.849.201-0', secreto: 'lumix1234', tipo: 'estudiante' as const },
  { etiqueta: '🧑‍🎓 Constanza Morales (1° Medio B)', rut: '21.482.901-0', secreto: 'lumix1234', tipo: 'estudiante' as const },
  { etiqueta: '👩‍👦 Marcela González (apoderada de Lucas)', rut: '14.821.903-6', secreto: 'fenix2026', tipo: 'apoderado' as const },
  { etiqueta: '🧠 Macarena Soto (Dupla Psicosocial)', rut: '16.491.203-5', secreto: 'dupla123', tipo: 'funcionario' as const },
  { etiqueta: '👩‍🏫 Prof. Lorena Castro (1° Medio A)', rut: '13.782.110-9', secreto: 'docente123', tipo: 'funcionario' as const },
];

// "21.849.201-0", "218492014" y "21849201-4" se consideran el mismo RUT
const normalizarRut = (rut: string) => rut.replace(/[.\-\s]/g, '').toUpperCase();

// Quita los datos secretos antes de guardar o devolver el usuario
function sinSecretos(u: MobileUser & { pin?: string; clave?: string }): MobileUser {
  const { pin, clave, ...user } = u;
  return user;
}

export type LoginResult = { success: true; user: MobileUser } | { success: false; error: string };

class MobileAuthService {
  async loginMobile(rut: string, secret: string, tipo: TipoIngreso): Promise<LoginResult> {
    // El servicio también valida (no solo el formulario): ningún RUT inválido llega a Supabase
    const errorDatos = validarRut(rut) ?? validarClave(secret.trim());
    if (errorDatos) return { success: false, error: errorDatos };
    const buscado = normalizarRut(rut);
    const estudiante = PADRON_MOVIL.estudiantes.find((e) => normalizarRut(e.rut) === buscado);
    const apoderado = PADRON_MOVIL.apoderados.find((a) => normalizarRut(a.rut) === buscado);

    if (supabaseHabilitado && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: correoDesdeRut(rut),
          password: secret.trim(),
        });
        if (error || !data.user) return { success: false, error: mensajeError(error) };

        const { data: perfil, error: errPerfil } = await supabase
          .from('perfiles')
          .select('rut, nombre, rol, curso')
          .eq('id', data.user.id)
          .single();
        const esFuncionario = perfil?.rol === 'docente' || perfil?.rol === 'convivencia';
        const rolValido = tipo === 'funcionario' ? esFuncionario : perfil?.rol === tipo;
        if (errPerfil || !perfil || !rolValido) {
          await supabase.auth.signOut();
          return {
            success: false,
            error: errPerfil
              ? mensajeError(errPerfil)
              : perfil?.rol === 'directivo'
                ? 'El equipo directivo usa el Portal Web.'
                : `Esta cuenta no es de ${tipo === 'estudiante' ? 'estudiante' : tipo === 'apoderado' ? 'apoderado' : 'funcionario'}.`,
          };
        }

        if (esFuncionario) {
          return this.guardar({
            rut: perfil.rut,
            nombre: perfil.nombre,
            rol: perfil.rol,
            curso: perfil.curso ?? undefined,
            cargo: perfil.rol === 'docente' && perfil.curso ? `Profesor/a Jefe ${perfil.curso}` : CARGO[perfil.rol as 'docente' | 'convivencia'],
            colegio: COLEGIO,
          });
        }

        // El apoderado no puede leer el perfil del pupilo (RLS). La función mis_pupilos entrega solo
        // rut, nombre y curso de SUS pupilos; si falla, se usa el padrón local de la demo.
        let pupilo: { rut: string; nombre: string; curso: string | null } | undefined;
        if (tipo === 'apoderado') {
          const { data: pupilos } = await supabase.rpc('mis_pupilos');
          pupilo = Array.isArray(pupilos) ? pupilos[0] : undefined;
        }

        return this.guardar({
          rut: perfil.rut,
          nombre: perfil.nombre,
          rol: perfil.rol,
          curso: perfil.curso ?? undefined,
          pupiloRut: pupilo?.rut ?? apoderado?.pupiloRut,
          pupiloNombre: pupilo?.nombre ?? apoderado?.pupiloNombre,
          pupiloCurso: pupilo ? pupilo.curso ?? undefined : apoderado?.pupiloCurso,
          colegio: COLEGIO,
        });
      } catch (e) {
        return { success: false, error: mensajeError(e) };
      }
    }

    if (tipo === 'funcionario') {
      return { success: false, error: 'El ingreso de funcionarios necesita conexión con Supabase.' };
    }

    if (tipo === 'estudiante') {
      if (!estudiante) return { success: false, error: 'RUT no encontrado en el Padrón Escolar del Colegio Fénix.' };
      if (estudiante.pin !== secret.trim()) return { success: false, error: 'Contraseña incorrecta (Demo: lumix1234).' };
      return this.guardar(sinSecretos(estudiante));
    }

    if (!apoderado) return { success: false, error: 'RUT de apoderado no registrado en el sistema.' };
    if (apoderado.clave !== secret.trim()) return { success: false, error: 'Clave incorrecta (Demo: fenix2026).' };
    return this.guardar(sinSecretos(apoderado));
  }

  private guardar(user: MobileUser): LoginResult {
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user)).catch(() => {});
    return { success: true, user };
  }

  // Con Supabase, la sesión guardada solo vale si el token sigue vigente
  async restoreSession(): Promise<MobileUser | null> {
    try {
      const saved = await AsyncStorage.getItem(SESSION_KEY);
      if (!saved) return null;
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          await AsyncStorage.removeItem(SESSION_KEY);
          return null;
        }
      }
      return JSON.parse(saved) as MobileUser;
    } catch {
      return null;
    }
  }

  async logout() {
    try {
      await supabase?.auth.signOut();
    } catch {
      // sin conexión: el token local se descarta igual
    }
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {
      // sin almacenamiento disponible: la sesión solo vivía en memoria
    }
  }

  // RUT del estudiante cuya mascota corresponde mostrar: el propio, o el pupilo del apoderado
  rutEstudianteDe(user: MobileUser): string | undefined {
    if (user.rol === 'estudiante') return user.rut;
    if (user.rol !== 'apoderado') return undefined;
    return user.pupiloRut ?? PADRON_MOVIL.apoderados.find((a) => a.rut === user.rut)?.pupiloRut;
  }
}

export const authService = new MobileAuthService();
