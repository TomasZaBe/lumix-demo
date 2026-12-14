/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/services/funcionariosService.ts
 *
 * Datos para los funcionarios en el celular. La seguridad la pone Supabase (RLS), no la app:
 * - Dupla Psicosocial (rol convivencia): lee y gestiona las alertas y los check-ins en rojo.
 * - Docente: solo conteos anónimos de su curso (función resumen_mi_curso) y comunicados.
 */

import { supabase, mensajeError } from '../supabase';

export type EstadoAlerta = 'pendiente' | 'en_atencion' | 'resuelto';

export interface AlertaDupla {
  id: string;
  folio: string;
  estudiante: string;
  rut: string;
  curso: string;
  motivo: string;
  prioridad: string;
  estado: EstadoAlerta;
  creadoEn: string;
  recibidoEn?: string;
  atendidoPor?: string;
}

export interface CheckinRojo {
  id: string;
  estudiante: string;
  curso: string;
  subemocion: string;
  creadoEn: string;
}

export interface ResumenCurso {
  curso: string;
  estudiantes: number;
  checkinsRojos7d: number;
  alertas7d: number;
  casosEnAtencion: number;
}

export interface ComunicadoFuncionario {
  id: string;
  titulo: string;
  contenido: string;
  alcance: string;
  cursoDestino?: string;
  remitente: string;
  creadoEn: string;
}

export const folioTexto = (folio: number) => `TCK-${String(folio).padStart(4, '0')}`;

const una = <T,>(rel: T | T[] | null | undefined): T | undefined => (Array.isArray(rel) ? rel[0] : rel ?? undefined);

function cliente() {
  if (!supabase) throw new Error('Esta función necesita conexión con Supabase.');
  return supabase;
}

class FuncionariosService {
  // ---------------- Dupla Psicosocial ----------------

  async alertas(): Promise<AlertaDupla[]> {
    const { data, error } = await cliente()
      .from('tickets_alerta')
      .select(
        'id, folio, motivo, prioridad, estado, creado_en, recibido_en, ' +
          'estudiante:perfiles!estudiante_id(rut, nombre, curso), atendido:perfiles!atendido_por(nombre)'
      )
      .order('creado_en', { ascending: false })
      .limit(50);
    if (error) throw new Error(mensajeError(error));
    return (data ?? []).map((f: any) => {
      const est = una<{ rut: string; nombre: string; curso: string | null }>(f.estudiante);
      return {
        id: f.id,
        folio: folioTexto(f.folio),
        estudiante: est?.nombre ?? 'Estudiante',
        rut: est?.rut ?? '—',
        curso: est?.curso ?? '—',
        motivo: f.motivo,
        prioridad: f.prioridad,
        estado: f.estado,
        creadoEn: f.creado_en,
        recibidoEn: f.recibido_en ?? undefined,
        atendidoPor: una<{ nombre: string }>(f.atendido)?.nombre,
      };
    });
  }

  async checkinsRojos(dias = 7): Promise<CheckinRojo[]> {
    const desde = new Date(Date.now() - dias * 86400000).toISOString();
    const { data, error } = await cliente()
      .from('checkins_emocionales')
      .select('id, curso, sub_emocion, creado_en, estudiante:perfiles!usuario_id(nombre)')
      .eq('color', 'rojo')
      .gte('creado_en', desde)
      .order('creado_en', { ascending: false })
      .limit(30);
    if (error) throw new Error(mensajeError(error));
    return (data ?? []).map((c: any) => ({
      id: c.id,
      estudiante: una<{ nombre: string }>(c.estudiante)?.nombre ?? 'Estudiante',
      curso: c.curso,
      subemocion: c.sub_emocion,
      creadoEn: c.creado_en,
    }));
  }

  // Acuse de recibo: Supabase registra la hora en que la alerta llegó a Convivencia
  async marcarRecibido(id: string): Promise<void> {
    await cliente().rpc('marcar_recibido', { p_ticket: id });
  }

  async atender(id: string): Promise<void> {
    const sb = cliente();
    const { data: sesion } = await sb.auth.getUser();
    const { error } = await sb
      .from('tickets_alerta')
      .update({ estado: 'en_atencion', atendido_por: sesion.user?.id ?? null })
      .eq('id', id);
    if (error) throw new Error(mensajeError(error));
  }

  // Resolver exige una nota: queda en la bitácora (notas_caso) y como observación de cierre
  async resolver(id: string, nota: string): Promise<void> {
    const texto = nota.trim();
    if (!texto) throw new Error('Escribe una nota para cerrar el caso.');
    const sb = cliente();
    const { data: sesion } = await sb.auth.getUser();
    const { error: errNota } = await sb.from('notas_caso').insert({ ticket_id: id, nota: texto.slice(0, 2000) });
    if (errNota) throw new Error(mensajeError(errNota));
    const { error } = await sb
      .from('tickets_alerta')
      .update({ estado: 'resuelto', atendido_por: sesion.user?.id ?? null, observaciones: texto.slice(0, 2000) })
      .eq('id', id);
    if (error) throw new Error(mensajeError(error));
  }

  // ---------------- Docente ----------------

  async resumenCurso(): Promise<ResumenCurso | null> {
    const { data, error } = await cliente().rpc('resumen_mi_curso');
    if (error) throw new Error(mensajeError(error));
    const f = Array.isArray(data) ? data[0] : undefined;
    if (!f) return null;
    return {
      curso: f.curso,
      estudiantes: f.estudiantes,
      checkinsRojos7d: f.checkins_rojos_7d,
      alertas7d: f.alertas_7d,
      casosEnAtencion: f.casos_en_atencion,
    };
  }

  // RLS entrega al docente los comunicados generales, los de su curso y los que él publicó
  async comunicados(): Promise<ComunicadoFuncionario[]> {
    const { data, error } = await cliente()
      .from('comunicados')
      .select('id, titulo, contenido, alcance, curso_destino, remitente_nombre, creado_en')
      .order('creado_en', { ascending: false })
      .limit(20);
    if (error) throw new Error(mensajeError(error));
    return (data ?? []).map((c: any) => ({
      id: c.id,
      titulo: c.titulo,
      contenido: c.contenido,
      alcance: c.alcance,
      cursoDestino: c.curso_destino ?? undefined,
      remitente: c.remitente_nombre ?? 'Colegio Fénix',
      creadoEn: c.creado_en,
    }));
  }

  // Supabase fija el remitente y limita al docente a su propio curso
  async publicarComunicado(titulo: string, contenido: string, curso: string): Promise<void> {
    const sb = cliente();
    const { data: sesion } = await sb.auth.getUser();
    if (!sesion.user) throw new Error('Tu sesión expiró. Vuelve a ingresar.');
    const { error } = await sb.from('comunicados').insert({
      titulo: titulo.trim().slice(0, 120),
      contenido: contenido.trim().slice(0, 2000),
      alcance: 'curso',
      curso_destino: curso,
      remitente_id: sesion.user.id,
    });
    if (error) throw new Error(mensajeError(error));
  }
}

export const funcionariosService = new FuncionariosService();
