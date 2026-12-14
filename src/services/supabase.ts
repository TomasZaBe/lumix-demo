/**
 * [BACKEND - Supabase (PostgreSQL + Auth + Realtime), región sa-east-1]
 * Ruta: src/services/supabase.ts
 *
 * Si .env.local define VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY, la demo usa Supabase:
 * login real por RUT, alertas guardadas en PostgreSQL con RLS y entrega por Realtime (WebSocket).
 * Sin esas variables, la demo funciona como antes con el servidor local (server.ts).
 *
 * Hay dos clientes porque en esta misma página conviven dos sesiones distintas:
 * el simulador de la app móvil (estudiante/apoderado) y el portal web (Convivencia, docente, directivo).
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { AlertTicket } from './mockService';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
  | string
  | undefined;

export const supabaseHabilitado = Boolean(url && key);

function crearCliente(storageKey: string, storage: Storage): SupabaseClient | null {
  if (!supabaseHabilitado) return null;
  return createClient(url!, key!, {
    auth: { storageKey, storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

// La sesión del portal web dura lo que la pestaña (equipo del colegio en computadores compartidos)
export const supabaseWeb = crearCliente('lumix-portal-web', window.sessionStorage);
export const supabaseMovil = crearCliente('lumix-app-movil', window.localStorage);

// Los menores no entregan correo: la cuenta interna se deriva del RUT (21.849.201-4 → 218492014@lumix-demo.cl)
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
