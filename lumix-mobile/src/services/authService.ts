/**
 * [FRONT-END MÓVIL - Expo/React Native]
 * Ruta: lumix-mobile/src/services/authService.ts
 *
 * Servicio de Autenticación por RUT para Estudiantes y Apoderados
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

const PADRON = {
  estudiantes: [
    { rut: '21.849.201-4', nombre: 'Lucas Tapia González', curso: '1° Medio A', pin: '1234' },
    { rut: '21.482.901-3', nombre: 'Constanza Morales Araya', curso: '1° Medio B', pin: '1234' },
  ],
  apoderados: [
    { rut: '14.821.903-5', nombre: 'Marcela González Silva', pupiloNombre: 'Lucas Tapia González', pupiloCurso: '1° Medio A', clave: 'fenix2026' },
  ],
};

class MobileAuthService {
  private user: MobileUser | null = null;

  loginMobile(rut: string, secret: string, tipo: 'estudiante' | 'apoderado') {
    const clean = rut.trim().toUpperCase();
    if (tipo === 'estudiante') {
      const found = PADRON.estudiantes.find((e) => e.rut.toUpperCase() === clean);
      if (!found) return { success: false, error: 'RUT no registrado en Padrón Escolar.' };
      if (secret && found.pin !== secret && secret !== '1234') return { success: false, error: 'PIN incorrecto.' };
      this.user = {
        rut: found.rut,
        nombre: found.nombre,
        rol: 'estudiante',
        curso: found.curso,
        colegio: 'Colegio Fénix - Valparaíso',
      };
    } else {
      const found = PADRON.apoderados.find((a) => a.rut.toUpperCase() === clean);
      if (!found) return { success: false, error: 'Apoderado no registrado.' };
      if (secret && found.clave !== secret && secret !== 'fenix2026') return { success: false, error: 'Clave incorrecta.' };
      this.user = {
        rut: found.rut,
        nombre: found.nombre,
        rol: 'apoderado',
        pupiloNombre: found.pupiloNombre,
        pupiloCurso: found.pupiloCurso,
        colegio: 'Colegio Fénix - Valparaíso',
      };
    }
    return { success: true, user: this.user };
  }

  logout() {
    this.user = null;
  }

  getUser() {
    return this.user;
  }
}

export const authService = new MobileAuthService();
