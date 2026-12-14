/**
 * [PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/services/tipos.ts
 *
 * Tipos compartidos del portal institucional.
 */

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

export interface WebUser {
  rut: string;
  email: string;
  nombre: string;
  cargo: string;
  rol: 'docente' | 'dupla' | 'directivo';
  cursoAsignado?: string;
  colegio: string;
}
