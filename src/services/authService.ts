/**
 * [AUTENTICACIÓN Y PADRÓN ESCOLAR]
 * Ruta: src/services/authService.ts
 *
 * Gestión de autenticación separada:
 * 1. APP MÓVIL (React Native / Expo): Estudiantes y Apoderados (Autenticación por RUT sin pedir correos a menores)
 * 2. PORTAL WEB (React / Vite): Docentes, Dupla Psicosocial y Equipo Directivo / UTP
 *
 * Con Supabase configurado (.env.local), el RUT y la contraseña se validan en Supabase Auth y el rol
 * se lee de la tabla perfiles (cargada desde el padrón escolar). Sin Supabase, se usa el padrón local.
 */

import { supabaseHabilitado, supabaseMovil, supabaseWeb, correoDesdeRut, mensajeError } from './supabase';
import { validarRut, validarUsuario, validarClave } from '../utils/rut';

export interface MobileUser {
  rut: string;
  nombre: string;
  rol: 'estudiante' | 'apoderado';
  curso?: string;
  pupiloNombre?: string;
  pupiloCurso?: string;
  colegio: string;
}

export interface WebUser {
  rut: string;
  email: string;
  nombre: string;
  cargo: string;
  rol: 'docente' | 'dupla' | 'directivo';
  cursoAsignado?: string;
  colegio: string;
}

// Cuentas registradas en Padrón Escolar para la App Móvil
export const PADRON_MOVIL: {
  estudiantes: Array<MobileUser & { pin: string }>;
  apoderados: Array<MobileUser & { clave: string; pupiloRut: string }>;
} = {
  estudiantes: [
    {
      rut: '21.849.201-0',
      nombre: 'Lucas Tapia González',
      rol: 'estudiante',
      curso: '1° Medio A',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: 'lumix1234',
    },
    {
      rut: '21.482.901-0',
      nombre: 'Constanza Morales Araya',
      rol: 'estudiante',
      curso: '1° Medio B',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: 'lumix1234',
    },
    {
      rut: '22.091.314-7',
      nombre: 'Sebastián Valenzuela Díaz',
      rol: 'estudiante',
      curso: '8° Básico A',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: 'lumix1234',
    },
    {
      rut: '22.315.478-6',
      nombre: 'Valentina Rojas Fuentes',
      rol: 'estudiante',
      curso: '1° Medio A',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: 'lumix1234',
    },
    {
      rut: '22.140.663-K',
      nombre: 'Matías Herrera Castillo',
      rol: 'estudiante',
      curso: '1° Medio B',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: 'lumix1234',
    },
  ],
  apoderados: [
    {
      rut: '14.821.903-6',
      nombre: 'Marcela González Silva',
      rol: 'apoderado',
      pupiloRut: '21.849.201-0',
      pupiloNombre: 'Lucas Tapia González',
      pupiloCurso: '1° Medio A',
      colegio: 'Colegio Fénix - Valparaíso',
      clave: 'fenix2026',
    },
    {
      rut: '15.390.112-0',
      nombre: 'Claudia Díaz Ruiz',
      rol: 'apoderado',
      pupiloRut: '22.091.314-7',
      pupiloNombre: 'Sebastián Valenzuela Díaz',
      pupiloCurso: '8° Básico A',
      colegio: 'Colegio Fénix - Valparaíso',
      clave: 'fenix2026',
    },
  ],
};

// Cuentas institucionales para el Portal Web
export const USUARIOS_WEB: Array<WebUser & { clave: string }> = [
  {
    rut: '13.782.110-9',
    email: 'l.castro@colegiofenix.cl',
    nombre: 'Prof. Lorena Castro',
    cargo: 'Profesora Jefa 1° Medio A',
    rol: 'docente',
    cursoAsignado: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'docente123',
  },
  {
    rut: '16.491.203-5',
    email: 'm.soto@colegiofenix.cl',
    nombre: 'Psicóloga Macarena Soto',
    cargo: 'Dupla Psicosocial / Convivencia Escolar',
    rol: 'dupla',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'dupla123',
  },
  {
    rut: '11.902.431-5',
    email: 'direccion@colegiofenix.cl',
    nombre: 'Directora Carmen Gloria Valdés',
    cargo: 'Equipo Directivo / UTP',
    rol: 'directivo',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'directivo123',
  },
];

type Resultado<T> = { success: boolean; user?: T; error?: string };

const normalizarRut = (rut: string) => rut.replace(/[.\-\s]/g, '').toUpperCase();

const CARGO_POR_ROL: Record<WebUser['rol'], string> = {
  docente: 'Docente',
  dupla: 'Dupla Psicosocial / Convivencia Escolar',
  directivo: 'Equipo Directivo / UTP',
};

class AuthService {
  private mobileSession: MobileUser | null = null;
  private webSession: WebUser | null = null;

  constructor() {
    this.loadSessions();
  }

  // La sesión web vive en sessionStorage (igual que la sesión de Supabase del portal)
  private loadSessions() {
    try {
      const mob = localStorage.getItem('lumix_mobile_session');
      if (mob) this.mobileSession = JSON.parse(mob);
      const web = sessionStorage.getItem('lumix_web_session');
      if (web) this.webSession = JSON.parse(web);
    } catch {
      // ignore
    }
  }

  private guardarMovil(user: MobileUser): Resultado<MobileUser> {
    this.mobileSession = user;
    try {
      localStorage.setItem('lumix_mobile_session', JSON.stringify(user));
    } catch {}
    return { success: true, user };
  }

  private guardarWeb(user: WebUser): Resultado<WebUser> {
    this.webSession = user;
    try {
      sessionStorage.setItem('lumix_web_session', JSON.stringify(user));
    } catch {}
    return { success: true, user };
  }

  // Descarta las sesiones guardadas si Supabase ya no tiene una sesión válida (expiró o se cerró)
  async sincronizarSesiones(): Promise<{ mobile: MobileUser | null; web: WebUser | null }> {
    if (supabaseHabilitado) {
      const [movil, web] = await Promise.all([supabaseMovil!.auth.getSession(), supabaseWeb!.auth.getSession()]);
      if (!movil.data.session && this.mobileSession) this.logoutMobile();
      if (!web.data.session && this.webSession) this.logoutWeb();
    }
    return { mobile: this.mobileSession, web: this.webSession };
  }

  // --- APP MÓVIL AUTH (Estudiante y Apoderado) ---
  async loginMobile(rut: string, secret: string, tipo: 'estudiante' | 'apoderado'): Promise<Resultado<MobileUser>> {
    // El servicio también valida (no solo el formulario): ningún RUT inválido llega a Supabase
    const errorDatos = validarRut(rut) ?? validarClave(secret.trim());
    if (errorDatos) return { success: false, error: errorDatos };
    const buscado = normalizarRut(rut);
    const estudiante = PADRON_MOVIL.estudiantes.find((e) => normalizarRut(e.rut) === buscado);
    const apoderado = PADRON_MOVIL.apoderados.find((a) => normalizarRut(a.rut) === buscado);

    if (supabaseHabilitado) {
      const { data, error } = await supabaseMovil!.auth.signInWithPassword({
        email: correoDesdeRut(rut),
        password: secret.trim(),
      });
      if (error || !data.user) return { success: false, error: mensajeError(error) };

      const { data: perfil, error: errPerfil } = await supabaseMovil!
        .from('perfiles')
        .select('rut, nombre, rol, curso')
        .eq('id', data.user.id)
        .single();
      if (errPerfil || !perfil || perfil.rol !== tipo) {
        await supabaseMovil!.auth.signOut();
        return {
          success: false,
          error: errPerfil
            ? mensajeError(errPerfil)
            : `Esta cuenta no es de ${tipo === 'estudiante' ? 'estudiante' : 'apoderado'}.`,
        };
      }

      return this.guardarMovil({
        rut: perfil.rut,
        nombre: perfil.nombre,
        rol: tipo,
        curso: perfil.curso ?? undefined,
        // El apoderado no puede leer el perfil del pupilo (RLS): el nombre se muestra desde el padrón de la demo
        pupiloNombre: apoderado?.pupiloNombre,
        pupiloCurso: apoderado?.pupiloCurso,
        colegio: 'Colegio Fénix - Valparaíso',
      });
    }

    if (tipo === 'estudiante') {
      if (!estudiante) return { success: false, error: 'RUT no encontrado en el Padrón Escolar del Colegio Fénix.' };
      if (estudiante.pin !== secret.trim()) return { success: false, error: 'Contraseña incorrecta (Demo: lumix1234).' };
      const { pin, ...user } = estudiante;
      return this.guardarMovil(user);
    }

    if (!apoderado) return { success: false, error: 'RUT de apoderado no registrado en el sistema.' };
    if (apoderado.clave !== secret.trim()) return { success: false, error: 'Clave incorrecta (Demo: fenix2026).' };
    const { clave, pupiloRut, ...user } = apoderado;
    return this.guardarMovil(user);
  }

  logoutMobile() {
    this.mobileSession = null;
    supabaseMovil?.auth.signOut().catch(() => {});
    try {
      localStorage.removeItem('lumix_mobile_session');
    } catch {}
  }

  getMobileSession(): MobileUser | null {
    return this.mobileSession;
  }

  // --- PORTAL WEB AUTH (Docente, Dupla, Directivo) ---
  async loginWeb(emailOrRut: string, secret: string): Promise<Resultado<WebUser>> {
    // El servicio también valida (no solo el formulario): nada inválido llega a Supabase
    const errorDatos = validarUsuario(emailOrRut) ?? validarClave(secret);
    if (errorDatos) return { success: false, error: errorDatos };
    const query = emailOrRut.trim().toLowerCase();
    const found = USUARIOS_WEB.find(
      (u) => u.email.toLowerCase() === query || normalizarRut(u.rut) === normalizarRut(query)
    );

    if (supabaseHabilitado) {
      // El correo institucional de la demo se traduce a su RUT; la cuenta de Supabase se identifica por RUT
      const rut = query.includes('@') ? found?.rut : emailOrRut.trim();
      if (!rut) return { success: false, error: 'Usuario institucional no encontrado. Ingrese su RUT.' };

      const { data, error } = await supabaseWeb!.auth.signInWithPassword({
        email: correoDesdeRut(rut),
        password: secret,
      });
      if (error || !data.user) return { success: false, error: mensajeError(error) };

      const { data: perfil, error: errPerfil } = await supabaseWeb!
        .from('perfiles')
        .select('rut, nombre, rol, curso')
        .eq('id', data.user.id)
        .single();
      const rol: WebUser['rol'] | null =
        perfil?.rol === 'convivencia' ? 'dupla' : perfil?.rol === 'docente' || perfil?.rol === 'directivo' ? perfil.rol : null;
      if (errPerfil || !perfil || !rol) {
        await supabaseWeb!.auth.signOut();
        return {
          success: false,
          error: errPerfil ? mensajeError(errPerfil) : 'Esta cuenta es de la App Móvil, no del portal institucional.',
        };
      }

      const institucional = USUARIOS_WEB.find((u) => normalizarRut(u.rut) === normalizarRut(perfil.rut));
      return this.guardarWeb({
        rut: perfil.rut,
        email: institucional?.email ?? data.user.email ?? '',
        nombre: perfil.nombre,
        cargo: institucional?.cargo ?? CARGO_POR_ROL[rol],
        rol,
        cursoAsignado: perfil.curso ?? undefined,
        colegio: 'Colegio Fénix - Valparaíso',
      });
    }

    if (!found) {
      return {
        success: false,
        error: 'Usuario institucional no encontrado. Ingrese correo @colegiofenix.cl o RUT.',
      };
    }
    if (found.clave !== secret) {
      return { success: false, error: 'Contraseña institucional incorrecta.' };
    }
    const { clave, ...user } = found;
    return this.guardarWeb(user);
  }

  logoutWeb() {
    this.webSession = null;
    supabaseWeb?.auth.signOut().catch(() => {});
    try {
      sessionStorage.removeItem('lumix_web_session');
    } catch {}
  }

  getWebSession(): WebUser | null {
    return this.webSession;
  }
}

export const authService = new AuthService();
