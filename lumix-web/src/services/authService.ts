/**
 * [PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/services/authService.ts
 *
 * Login institucional (Docente, Dupla Psicosocial / Convivencia, Directivo) con Supabase Auth.
 * La cuenta se identifica por RUT; el rol se lee de la tabla perfiles (no lo decide el navegador).
 */

import { supabaseWeb, correoDesdeRut, mensajeError } from './supabase';
import type { WebUser } from './tipos';
import { validarUsuario, validarClave } from '../utils/rut';

export type { WebUser };

// Directorio institucional: traduce el correo @colegiofenix.cl al RUT y aporta el cargo visible.
// Las contraseñas viven solo en Supabase Auth.
export const USUARIOS_WEB: WebUser[] = [
  {
    rut: '13.782.110-9',
    email: 'l.castro@colegiofenix.cl',
    nombre: 'Prof. Lorena Castro',
    cargo: 'Profesora Jefa 1° Medio A',
    rol: 'docente',
    cursoAsignado: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
  },
  {
    rut: '16.491.203-5',
    email: 'm.soto@colegiofenix.cl',
    nombre: 'Psicóloga Macarena Soto',
    cargo: 'Dupla Psicosocial / Convivencia Escolar',
    rol: 'dupla',
    colegio: 'Colegio Fénix - Valparaíso',
  },
  {
    rut: '11.902.431-5',
    email: 'direccion@colegiofenix.cl',
    nombre: 'Directora Carmen Gloria Valdés',
    cargo: 'Equipo Directivo / UTP',
    rol: 'directivo',
    colegio: 'Colegio Fénix - Valparaíso',
  },
];

type Resultado<T> = { success: boolean; user?: T; error?: string };

const normalizarRut = (rut: string) => rut.replace(/[.\-\s]/g, '').toUpperCase();

const CARGO_POR_ROL: Record<WebUser['rol'], string> = {
  docente: 'Docente',
  dupla: 'Dupla Psicosocial / Convivencia Escolar',
  directivo: 'Equipo Directivo / UTP',
};

const CLAVE_SESION = 'lumix_web_session';

class AuthService {
  private webSession: WebUser | null = null;

  constructor() {
    try {
      const web = sessionStorage.getItem(CLAVE_SESION);
      if (web) this.webSession = JSON.parse(web);
    } catch {
      // sin almacenamiento: se pide login
    }
  }

  private guardarWeb(user: WebUser): Resultado<WebUser> {
    this.webSession = user;
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(user));
    } catch {}
    return { success: true, user };
  }

  // Descarta la sesión guardada si Supabase ya no tiene una sesión válida (expiró o se cerró)
  async sincronizarSesion(): Promise<WebUser | null> {
    const { data } = await supabaseWeb!.auth.getSession();
    if (!data.session && this.webSession) this.logoutWeb();
    return this.webSession;
  }

  async loginWeb(emailOrRut: string, secret: string): Promise<Resultado<WebUser>> {
    // El servicio también valida (no solo el formulario): nada inválido llega a Supabase
    const errorDatos = validarUsuario(emailOrRut) ?? validarClave(secret);
    if (errorDatos) return { success: false, error: errorDatos };
    const query = emailOrRut.trim().toLowerCase();
    const found = USUARIOS_WEB.find(
      (u) => u.email.toLowerCase() === query || normalizarRut(u.rut) === normalizarRut(query)
    );

    {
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

  }

  logoutWeb() {
    this.webSession = null;
    supabaseWeb?.auth.signOut().catch(() => {});
    try {
      sessionStorage.removeItem(CLAVE_SESION);
    } catch {}
  }

  getWebSession(): WebUser | null {
    return this.webSession;
  }
}

export const authService = new AuthService();
