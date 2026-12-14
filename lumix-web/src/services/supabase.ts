/**
 * [PORTAL WEB - React + Vite] · Backend: Supabase (PostgreSQL + Auth + Realtime), región sa-east-1
 * Ruta: lumix-web/src/services/supabase.ts
 *
 * El portal se conecta directo a Supabase con la clave publicable (pensada para clientes).
 * La seguridad la ponen las políticas RLS de la base: cada rol solo lee y modifica lo suyo.
 * Es la misma base de datos que usa la app móvil (lumix-mobile); no hay backend propio.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { AlertTicket } from './tipos';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
  | string
  | undefined;

export const supabaseHabilitado = Boolean(url && key);

// La sesión del portal dura lo que la pestaña (equipo del colegio en computadores compartidos)
export const supabaseWeb: SupabaseClient | null = supabaseHabilitado
  ? createClient(url!, key!, {
      auth: {
        storageKey: 'lumix-portal-web',
        storage: window.sessionStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Los menores no entregan correo: la cuenta interna se deriva del RUT (21.849.201-0 → 218492010@lumix-demo.cl)
export function correoDesdeRut(rut: string): string {
  return `${rut.replace(/[^0-9kK]/g, '').toLowerCase()}@lumix-demo.cl`;
}

// ---------------------------------------------------------------------------
// Tickets de alerta: columnas que se leen y conversión al formato de la interfaz
// ---------------------------------------------------------------------------

export const SELECT_TICKET =
  'id, folio, motivo, subemocion, nivel_semaforo, prioridad, estado, observaciones, creado_en, recibido_en, ' +
  'estudiante:perfiles!estudiante_id(rut, nombre, curso), atendido:perfiles!atendido_por(nombre)';

export type EstadoDb = 'pendiente' | 'en_atencion' | 'resuelto';

const ESTADO_UI: Record<EstadoDb, AlertTicket['estado']> = {
  pendiente: 'Pendiente',
  en_atencion: 'En Atención',
  resuelto: 'Resuelto',
};

export const ESTADO_DB: Record<AlertTicket['estado'], EstadoDb> = {
  Pendiente: 'pendiente',
  'En Atención': 'en_atencion',
  Resuelto: 'resuelto',
};

export function folioTicket(folio: number): string {
  return `TCK-${String(folio).padStart(4, '0')}`;
}

// PostgREST devuelve la relación como objeto (o arreglo, según la versión de tipos)
const unaFila = <T,>(rel: T | T[] | null | undefined): T | undefined => (Array.isArray(rel) ? rel[0] : rel ?? undefined);

export function ticketDesdeFila(row: any): AlertTicket {
  const estudiante = unaFila<{ rut: string; nombre: string; curso: string | null }>(row.estudiante);
  const atendido = unaFila<{ nombre: string }>(row.atendido);
  return {
    id: folioTicket(row.folio),
    uuid: row.id,
    estudianteRut: estudiante?.rut ?? '—',
    estudianteNombre: estudiante?.nombre ?? 'Estudiante',
    curso: estudiante?.curso ?? '—',
    motivo: row.motivo,
    subemocion: row.subemocion ?? 'Alerta Socioemocional',
    nivelSemaforo: row.nivel_semaforo,
    estado: ESTADO_UI[row.estado as EstadoDb] ?? 'Pendiente',
    prioridad: row.prioridad,
    timestamp: row.creado_en,
    recibidoEn: row.recibido_en ?? undefined,
    duplaNotas: row.observaciones ?? undefined,
    atendidoPor: atendido?.nombre,
  };
}

// Traduce los errores de Supabase/PostgreSQL a mensajes para el usuario
export function mensajeError(error: unknown): string {
  const msg = (error as { message?: string })?.message ?? String(error);
  if (/Invalid login credentials/i.test(msg)) return 'RUT o contraseña incorrectos.';
  if (/Failed to fetch|NetworkError|fetch failed/i.test(msg)) return 'Sin conexión con Supabase. Revisa internet.';
  return msg;
}
