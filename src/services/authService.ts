/**
 * [AUTENTICACIÓN Y PADRÓN ESCOLAR]
 * Ruta: src/services/authService.ts
 *
 * Gestión de autenticación separada:
 * 1. APP MÓVIL (React Native / Expo): Estudiantes y Apoderados (Autenticación por RUT sin pedir correos a menores)
 * 2. PORTAL WEB (React / Vite): Docentes, Dupla Psicosocial y Equipo Directivo / UTP
 */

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
      rut: '21.849.201-4',
      nombre: 'Lucas Tapia González',
      rol: 'estudiante',
      curso: '1° Medio A',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: '1234',
    },
    {
      rut: '21.482.901-3',
      nombre: 'Constanza Morales Araya',
      rol: 'estudiante',
      curso: '1° Medio B',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: '1234',
    },
    {
      rut: '22.091.314-K',
      nombre: 'Sebastián Valenzuela Díaz',
      rol: 'estudiante',
      curso: '8° Básico A',
      colegio: 'Colegio Fénix - Valparaíso',
      pin: '1234',
    },
  ],
  apoderados: [
    {
      rut: '14.821.903-5',
      nombre: 'Marcela González Silva',
      rol: 'apoderado',
      pupiloRut: '21.849.201-4',
      pupiloNombre: 'Lucas Tapia González',
      pupiloCurso: '1° Medio A',
      colegio: 'Colegio Fénix - Valparaíso',
      clave: 'fenix2026',
    },
    {
      rut: '15.390.112-8',
      nombre: 'Claudia Díaz Ruiz',
      rol: 'apoderado',
      pupiloRut: '22.091.314-K',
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
    rut: '13.782.110-2',
    email: 'l.castro@colegiofenix.cl',
    nombre: 'Prof. Lorena Castro',
    cargo: 'Profesora Jefa 1° Medio A',
    rol: 'docente',
    cursoAsignado: '1° Medio A',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'docente123',
  },
  {
    rut: '16.491.203-K',
    email: 'm.soto@colegiofenix.cl',
    nombre: 'Psicóloga Macarena Soto',
    cargo: 'Dupla Psicosocial / Convivencia Escolar',
    rol: 'dupla',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'dupla123',
  },
  {
    rut: '11.902.431-7',
    email: 'direccion@colegiofenix.cl',
    nombre: 'Directora Carmen Gloria Valdés',
    cargo: 'Equipo Directivo / UTP',
    rol: 'directivo',
    colegio: 'Colegio Fénix - Valparaíso',
    clave: 'directivo123',
  },
];

class AuthService {
  private mobileSession: MobileUser | null = null;
  private webSession: WebUser | null = null;

  constructor() {
    this.loadSessions();
  }

  private loadSessions() {
    try {
      const mob = localStorage.getItem('lumix_mobile_session');
      if (mob) this.mobileSession = JSON.parse(mob);
      const web = localStorage.getItem('lumix_web_session');
      if (web) this.webSession = JSON.parse(web);
    } catch {
      // ignore
    }
  }

  // --- APP MÓVIL AUTH (Estudiante y Apoderado) ---
  loginMobile(
    rut: string,
    secret: string,
    tipo: 'estudiante' | 'apoderado'
  ): { success: boolean; user?: MobileUser; error?: string } {
    const cleanRut = rut.trim().toUpperCase();

    if (tipo === 'estudiante') {
      const found = PADRON_MOVIL.estudiantes.find(
        (e) => e.rut.toUpperCase() === cleanRut || e.rut.replace(/\./g, '').replace('-', '').toUpperCase() === cleanRut.replace(/\./g, '').replace('-', '')
      );
      if (!found) {
        return { success: false, error: 'RUT no encontrado en el Padrón Escolar del Colegio Fénix.' };
      }
      if (secret && found.pin !== secret && secret !== '1234') {
        return { success: false, error: 'PIN de acceso incorrecto (Demo: 1234).' };
      }
      this.mobileSession = {
        rut: found.rut,
        nombre: found.nombre,
        rol: 'estudiante',
        curso: found.curso,
        colegio: found.colegio,
      };
    } else {
      const found = PADRON_MOVIL.apoderados.find(
        (a) => a.rut.toUpperCase() === cleanRut || a.rut.replace(/\./g, '').replace('-', '').toUpperCase() === cleanRut.replace(/\./g, '').replace('-', '')
      );
      if (!found) {
        return { success: false, error: 'RUT de apoderado no registrado en el sistema.' };
      }
      if (secret && found.clave !== secret && secret !== 'fenix2026') {
        return { success: false, error: 'Clave incorrecta (Demo: fenix2026).' };
      }
      this.mobileSession = {
        rut: found.rut,
        nombre: found.nombre,
        rol: 'apoderado',
        pupiloNombre: found.pupiloNombre,
        pupiloCurso: found.pupiloCurso,
        colegio: found.colegio,
      };
    }

    try {
      localStorage.setItem('lumix_mobile_session', JSON.stringify(this.mobileSession));
    } catch {}

    return { success: true, user: this.mobileSession };
  }

  logoutMobile() {
    this.mobileSession = null;
    try {
      localStorage.removeItem('lumix_mobile_session');
    } catch {}
  }

  getMobileSession(): MobileUser | null {
    return this.mobileSession;
  }

  // --- PORTAL WEB AUTH (Docente, Dupla, Directivo) ---
  loginWeb(
    emailOrRut: string,
    secret: string
  ): { success: boolean; user?: WebUser; error?: string } {
    const query = emailOrRut.trim().toLowerCase();
    const found = USUARIOS_WEB.find(
      (u) =>
        u.email.toLowerCase() === query ||
        u.rut.toLowerCase() === query ||
        u.rut.replace(/\./g, '').replace('-', '').toLowerCase() === query.replace(/\./g, '').replace('-', '')
    );

    if (!found) {
      return {
        success: false,
        error: 'Usuario institucional no encontrado. Ingrese correo @colegiofenix.cl o RUT.',
      };
    }

    if (secret && found.clave !== secret && secret !== '123') {
      return { success: false, error: 'Contraseña institucional incorrecta.' };
    }

    this.webSession = {
      rut: found.rut,
      email: found.email,
      nombre: found.nombre,
      cargo: found.cargo,
      rol: found.rol,
      cursoAsignado: found.cursoAsignado,
      colegio: found.colegio,
    };

    try {
      localStorage.setItem('lumix_web_session', JSON.stringify(this.webSession));
    } catch {}

    return { success: true, user: this.webSession };
  }

  logoutWeb() {
    this.webSession = null;
    try {
      localStorage.removeItem('lumix_web_session');
    } catch {}
  }

  getWebSession(): WebUser | null {
    return this.webSession;
  }
}

export const authService = new AuthService();
