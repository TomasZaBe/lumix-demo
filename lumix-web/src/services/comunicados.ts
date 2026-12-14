/**
 * [PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/services/comunicados.ts
 *
 * Comunicados oficiales unidireccionales hacia la app móvil (tabla comunicados).
 * Los estudiantes y apoderados los reciben en vivo por Supabase Realtime.
 */

import { supabaseHabilitado, supabaseWeb, mensajeError } from './supabase';

class ComunicadosService {
  // Publica un comunicado desde el Portal Web (docente, directivo o convivencia).
  // Supabase fija el remitente y, si es docente, lo limita a su propio curso.
  // Devuelve cuánto tardó en quedar guardado (ms).
  async publicarComunicado(titulo: string, contenido: string, alcance: 'curso' | 'general', cursoDestino?: string): Promise<number> {
    if (!supabaseHabilitado) return 0;
    const { data: sesion } = await supabaseWeb!.auth.getUser();
    if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar al portal.');
    const inicio = performance.now();
    const { error } = await supabaseWeb!.from('comunicados').insert({
      titulo: titulo.trim().slice(0, 120),
      contenido: contenido.trim().slice(0, 2000),
      alcance,
      curso_destino: alcance === 'curso' ? cursoDestino ?? null : null,
      remitente_id: sesion.user.id,
    });
    if (error) throw new Error(mensajeError(error));
    return Math.round(performance.now() - inicio);
  }
}

export const comunicadosService = new ComunicadosService();
