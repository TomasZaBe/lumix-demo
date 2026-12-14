/**
 * [FRONT-END WEB / MÓVIL]
 * Ruta: src/components/DuplaPsicosocialView.tsx
 *
 * MÓDULO 1 & C: Consola Web de la Dupla Psicosocial / Convivencia Escolar
 * - Recepción de alertas socioemocionales en tiempo real:
 *     · con Supabase: suscripción Realtime (WebSocket) a tickets_alerta, protegida por RLS
 *     · sin Supabase: consulta al servidor local cada 5 segundos
 * - Acuse de recibo (marcar_recibido) para medir la latencia real emisión → consola (KPI-01)
 * - Gestión del caso: Pendiente → En Atención → Resuelto (reglas validadas también en la base de datos)
 * - Bitácora confidencial de intervención (tabla notas_caso, visible solo para Convivencia)
 * - Check-ins en rojo de los últimos 7 días, en vivo (tabla checkins_emocionales, solo Convivencia)
 * - Acceso a datos individuales justificado por salvaguarda de menores (Ley N° 21.430)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Clock, CheckCircle2, FileText, Search, Wifi, WifiOff, Frown } from 'lucide-react';
import { AlertTicket } from '../services/mockService';
import { authService } from '../services/authService';
import {
  supabaseHabilitado,
  supabaseWeb,
  SELECT_TICKET,
  ESTADO_DB,
  folioTicket,
  ticketDesdeFila,
  mensajeError,
} from '../services/supabase';

interface NotaCaso {
  id: string;
  nota: string;
  creadoEn: string;
  autor: string;
}

interface Latencia {
  alertas: number;
  promedioS: number | null;
  maximaS: number | null;
}

interface CheckinRojo {
  id: string;
  rut: string;
  nombre: string;
  curso: string;
  subemocion: string;
  creadoEn: string;
}

const DIAS_CHECKINS = 7;

type Conexion = 'conectando' | 'en_vivo' | 'sin_conexion' | 'sondeo';

const latenciaMs = (t: AlertTicket) =>
  t.recibidoEn ? new Date(t.recibidoEn).getTime() - new Date(t.timestamp).getTime() : null;

export const DuplaPsicosocialView: React.FC = () => {
  const [tickets, setTickets] = useState<AlertTicket[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterEstado, setFilterEstado] = useState<'Todos' | 'Pendiente' | 'En Atención' | 'Resuelto'>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [nuevaNota, setNuevaNota] = useState('');
  const [asignadoA, setAsignadoA] = useState('Psicóloga Macarena Soto');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notas, setNotas] = useState<NotaCaso[]>([]);
  const [latencia, setLatencia] = useState<Latencia | null>(null);
  const [conexion, setConexion] = useState<Conexion>(supabaseHabilitado ? 'conectando' : 'sondeo');
  const [nuevaAlerta, setNuevaAlerta] = useState<string | null>(null);
  const [checkinsRojos, setCheckinsRojos] = useState<CheckinRojo[]>([]);
  // Cada cambio vuelve a crear el canal de Realtime (reconexión tras un corte)
  const [reintento, setReintento] = useState(0);

  const profesional = authService.getWebSession()?.nombre ?? 'Convivencia Escolar';
  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null;

  // ------------------------------------------------------------------
  // Carga de datos
  // ------------------------------------------------------------------
  const cargarLatencia = useCallback(async () => {
    if (!supabaseWeb) return;
    const { data } = await supabaseWeb.from('metricas_latencia').select('*').single();
    if (data) {
      setLatencia({
        alertas: Number(data.alertas_recibidas),
        promedioS: data.latencia_promedio_s === null ? null : Number(data.latencia_promedio_s),
        maximaS: data.latencia_maxima_s === null ? null : Number(data.latencia_maxima_s),
      });
    }
  }, []);

  const fetchTickets = useCallback(async () => {
    try {
      if (supabaseWeb) {
        const { data, error: err } = await supabaseWeb
          .from('tickets_alerta')
          .select(SELECT_TICKET)
          .order('creado_en', { ascending: false });
        if (err) throw err;
        setTickets((data ?? []).map(ticketDesdeFila));
        cargarLatencia();
      } else {
        const res = await fetch('/api/tickets');
        const json = await res.json();
        if (json.data) setTickets(json.data);
      }
    } catch (e) {
      console.error('Error al cargar las alertas:', e);
      setError(`No se pudieron cargar las alertas: ${mensajeError(e)}`);
    }
  }, [cargarLatencia]);

  // Check-ins en rojo recientes (la nota personal del estudiante nunca sale de su dispositivo)
  const cargarCheckins = useCallback(async () => {
    if (!supabaseWeb) return;
    const desde = new Date(Date.now() - DIAS_CHECKINS * 86400000).toISOString();
    const { data, error: err } = await supabaseWeb
      .from('checkins_emocionales')
      .select('id, curso, sub_emocion, creado_en, estudiante:perfiles!usuario_id(rut, nombre)')
      .eq('color', 'rojo')
      .gte('creado_en', desde)
      .order('creado_en', { ascending: false });
    if (err) {
      console.error('Error al cargar los check-ins:', err);
      return;
    }
    setCheckinsRojos(
      (data ?? []).map((c: any) => {
        const est = Array.isArray(c.estudiante) ? c.estudiante[0] : c.estudiante;
        return {
          id: c.id,
          rut: est?.rut ?? '—',
          nombre: est?.nombre ?? 'Estudiante',
          curso: c.curso,
          subemocion: c.sub_emocion,
          creadoEn: c.creado_en,
        };
      })
    );
  }, []);

  const cargarNotas = useCallback(async (uuid: string) => {
    if (!supabaseWeb) return;
    const { data, error: err } = await supabaseWeb
      .from('notas_caso')
      .select('id, nota, creado_en, autor:perfiles!autor_id(nombre)')
      .eq('ticket_id', uuid)
      .order('creado_en', { ascending: true });
    if (err) {
      setError(`No se pudo cargar la bitácora: ${mensajeError(err)}`);
      return;
    }
    setNotas(
      (data ?? []).map((n: any) => ({
        id: n.id,
        nota: n.nota,
        creadoEn: n.creado_en,
        autor: (Array.isArray(n.autor) ? n.autor[0]?.nombre : n.autor?.nombre) ?? 'Convivencia Escolar',
      }))
    );
  }, []);

  // ------------------------------------------------------------------
  // Tiempo real (Supabase) o sondeo cada 5 s (servidor local)
  // ------------------------------------------------------------------
  useEffect(() => {
    fetchTickets();
    cargarCheckins();

    if (!supabaseWeb) {
      const interval = setInterval(fetchTickets, 5000);
      return () => clearInterval(interval);
    }

    let avisoTimer: ReturnType<typeof setTimeout> | undefined;
    let reintentoTimer: ReturnType<typeof setTimeout> | undefined;
    // Antes de reconectar se refresca la sesión (tras horas inactiva o un PC suspendido, el token vence)
    const reconectar = (espera: number) => {
      clearTimeout(reintentoTimer);
      reintentoTimer = setTimeout(() => {
        supabaseWeb!.auth.getSession().finally(() => setReintento((n) => n + 1));
      }, espera);
    };
    const canal = supabaseWeb
      .channel('convivencia-alertas')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets_alerta' }, async (payload) => {
        if (payload.eventType === 'INSERT') {
          const fila = payload.new as { id: string; folio: number; recibido_en: string | null };
          // Acuse de recibo: la base de datos registra la hora de llegada a la consola
          if (!fila.recibido_en) {
            await supabaseWeb!.rpc('marcar_recibido', { p_ticket: fila.id });
          }
          setNuevaAlerta(`Nueva alerta recibida (folio ${folioTicket(fila.folio)})`);
          clearTimeout(avisoTimer);
          avisoTimer = setTimeout(() => setNuevaAlerta(null), 6000);
        }
        fetchTickets();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'checkins_emocionales' }, (payload) => {
        if ((payload.new as { color?: string }).color === 'rojo') cargarCheckins();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setConexion('en_vivo');
          fetchTickets(); // por si llegó algo mientras se conectaba
          cargarCheckins();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setConexion('sin_conexion');
          reconectar(5000);
        }
      });

    // Al volver a la pestaña o recuperar internet: actualiza y, si el canal se cayó, reconecta de inmediato
    const alVolver = () => {
      if (document.visibilityState !== 'visible') return;
      fetchTickets();
      cargarCheckins();
      if (canal.state !== 'joined' && canal.state !== 'joining') reconectar(0);
    };
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('online', alVolver);

    return () => {
      clearTimeout(avisoTimer);
      clearTimeout(reintentoTimer);
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('online', alVolver);
      supabaseWeb!.removeChannel(canal);
    };
  }, [fetchTickets, cargarCheckins, reintento]);

  const selectedUuid = selectedTicket?.uuid;
  useEffect(() => {
    setNotas([]);
    if (selectedUuid) cargarNotas(selectedUuid);
  }, [selectedUuid, cargarNotas]);

  // ------------------------------------------------------------------
  // Gestión del caso
  // ------------------------------------------------------------------
  const guardarNota = async (ticket: AlertTicket, texto: string) => {
    const { error: err } = await supabaseWeb!.from('notas_caso').insert({ ticket_id: ticket.uuid, nota: texto });
    if (err) throw err;
  };

  const handleGuardarNota = async () => {
    if (!selectedTicket?.uuid || !nuevaNota.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      await guardarNota(selectedTicket, nuevaNota.trim());
      setNuevaNota('');
      await cargarNotas(selectedTicket.uuid);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (ticket: AlertTicket, nuevoEstado: 'En Atención' | 'Resuelto') => {
    setIsLoading(true);
    setError(null);
    try {
      if (supabaseWeb && ticket.uuid) {
        const texto = nuevaNota.trim();
        // Observaciones de cierre: la nota recién escrita o la última de la bitácora
        const cierre = texto || notas[notas.length - 1]?.nota;
        if (nuevoEstado === 'Resuelto' && !cierre) {
          throw new Error('Para resolver el caso registra primero una nota en la bitácora.');
        }
        if (texto) await guardarNota(ticket, texto);

        const { data: sesion } = await supabaseWeb.auth.getUser();
        const cambios: Record<string, unknown> = {
          estado: ESTADO_DB[nuevoEstado],
          atendido_por: sesion.user?.id ?? null,
        };
        if (nuevoEstado === 'Resuelto') cambios.observaciones = cierre;

        const { error: err } = await supabaseWeb.from('tickets_alerta').update(cambios).eq('id', ticket.uuid);
        if (err) throw err;
        setNuevaNota('');
        await Promise.all([fetchTickets(), cargarNotas(ticket.uuid)]);
      } else {
        const res = await fetch(`/api/tickets/${ticket.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            estado: nuevoEstado,
            duplaNotas: nuevaNota.trim() || ticket.duplaNotas,
            atendidoPor: asignadoA,
          }),
        });
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
        setNuevaNota('');
        await fetchTickets();
      }
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setIsLoading(false);
    }
  };

  // Filtered tickets
  const filteredTickets = tickets.filter((t) => {
    const matchesEstado = filterEstado === 'Todos' || t.estado === filterEstado;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      t.estudianteNombre.toLowerCase().includes(q) ||
      t.estudianteRut.includes(searchTerm) ||
      t.curso.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q);
    return matchesEstado && matchesSearch;
  });

  const pendientesCount = tickets.filter((t) => t.estado === 'Pendiente').length;
  const latenciaSeleccionada = selectedTicket ? latenciaMs(selectedTicket) : null;
  // Estudiantes con más de un check-in en rojo en el período: señal de seguimiento prioritario
  const rojosPorRut = checkinsRojos.reduce<Record<string, number>>((acc, c) => {
    acc[c.rut] = (acc[c.rut] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      {/* Aviso de alerta nueva (Realtime) */}
      {nuevaAlerta && (
        <div className="fixed top-20 right-4 z-50 bg-rose-600 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-white text-xs font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 animate-pulse" /> {nuevaAlerta}
        </div>
      )}

      {/* Top Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-300 animate-pulse" /> Consola de Convivencia Escolar
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-heading">
              Gestión de Alertas Socioemocionales en Tiempo Real
            </h2>
            <p className="text-xs text-rose-100 mt-0.5">
              Colegio Fénix · Valparaíso · Protocolo de Acompañamiento Ley N° 21.430
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold">
              {conexion === 'en_vivo' && (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">En vivo · Supabase Realtime (WebSocket)</span>
                </>
              )}
              {conexion === 'conectando' && <span className="text-rose-200">Conectando con Supabase Realtime…</span>}
              {conexion === 'sin_conexion' && (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-300" />
                  <span className="text-amber-200">Sin conexión en tiempo real · revisa internet</span>
                </>
              )}
              {conexion === 'sondeo' && <span className="text-rose-200">Servidor local · actualización cada 5 s</span>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center">
              <span className="block text-[10px] text-rose-200 uppercase font-semibold">
                {latencia?.promedioS != null ? 'Latencia medida' : 'Meta de entrega'}
              </span>
              <span className="text-xl font-black text-emerald-300">
                {latencia?.promedioS != null ? `${latencia.promedioS.toFixed(2)} s` : '< 2 s'}
              </span>
              {latencia && (
                <span className="block text-[10px] text-rose-200">
                  {latencia.alertas > 0
                    ? `promedio de ${latencia.alertas} alerta${latencia.alertas === 1 ? '' : 's'} · máx ${latencia.maximaS?.toFixed(2)} s`
                    : 'sin mediciones aún'}
                </span>
              )}
            </div>

            <div className="bg-rose-500/40 backdrop-blur-md p-3 rounded-2xl border border-rose-400 text-center">
              <span className="block text-[10px] text-rose-200 uppercase font-semibold">
                Pendientes
              </span>
              <span className="text-xl font-black text-white">{pendientesCount} casos</span>
            </div>
          </div>
        </div>
      </div>

      {/* Check-ins en rojo (Supabase) */}
      {supabaseHabilitado && (
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Frown className="w-4 h-4 text-rose-500" /> Check-ins en rojo · últimos {DIAS_CHECKINS} días
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              {checkinsRojos.length} registro{checkinsRojos.length === 1 ? '' : 's'}
            </span>
          </div>
          {checkinsRojos.length === 0 ? (
            <p className="text-xs text-slate-400">Ningún estudiante ha marcado rojo en este período.</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {checkinsRojos.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-rose-50/60 border border-rose-100 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800">{c.nombre}</span>
                    <span className="text-slate-500"> · {c.curso} · {c.subemocion}</span>
                    {rojosPorRut[c.rut] > 1 && (
                      <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-600 text-white">
                        {rojosPorRut[c.rut]} rojos en {DIAS_CHECKINS} días
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(c.creadoEn).toLocaleString([], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="text-[10px] text-slate-400 mt-2">
            Solo Convivencia Escolar ve esta lista. La nota personal del estudiante no se comparte.
          </p>
        </div>
      )}

      {/* Main Grid: Lista de Casos y Detalle de Intervención */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Columna Izquierda: Filtros y Tickets (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Barra de Filtros */}
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por RUT, nombre, curso o folio..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex gap-1 w-full sm:w-auto overflow-x-auto">
              {(['Todos', 'Pendiente', 'En Atención', 'Resuelto'] as const).map((estado) => (
                <button
                  key={estado}
                  onClick={() => setFilterEstado(estado)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterEstado === estado
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {estado}
                </button>
              ))}
            </div>
          </div>

          {/* Listado de Tickets */}
          <div className="space-y-2.5">
            {filteredTickets.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-slate-500">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold">No hay alertas con estos filtros</p>
                <p className="text-xs text-slate-400">Todos los casos están al día.</p>
              </div>
            ) : (
              filteredTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => {
                    setSelectedId(ticket.id);
                    setError(null);
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] ${
                    selectedId === ticket.id
                      ? 'border-rose-500 bg-rose-50/50 shadow-md ring-2 ring-rose-300'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {ticket.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ticket.prioridad === 'Crítica'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ticket.prioridad}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ticket.estado === 'Pendiente'
                            ? 'bg-rose-600 text-white'
                            : ticket.estado === 'En Atención'
                            ? 'bg-amber-500 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {ticket.estado}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(ticket.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {ticket.estudianteNombre} ({ticket.curso})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        RUT: {ticket.estudianteRut} · {ticket.subemocion}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100 line-clamp-2">
                    "{ticket.motivo}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Columna Derecha: Detalle del Ticket y Gestión de Caso (5 cols) */}
        <div className="lg:col-span-5">
          {selectedTicket ? (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 sticky top-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-rose-600">
                    {selectedTicket.id}
                  </span>
                  <h3 className="text-base font-bold text-slate-800 font-heading">
                    {selectedTicket.estudianteNombre}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedTicket.curso} · RUT: {selectedTicket.estudianteRut}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Emitida {new Date(selectedTicket.timestamp).toLocaleString()}
                    {latenciaSeleccionada !== null && (
                      <span className="text-emerald-700 font-semibold"> · recibida en {latenciaSeleccionada} ms</span>
                    )}
                  </p>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    selectedTicket.estado === 'Pendiente'
                      ? 'bg-rose-100 text-rose-800'
                      : selectedTicket.estado === 'En Atención'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {selectedTicket.estado}
                </span>
              </div>

              {/* Motivo del Estudiante */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Reporte del Estudiante:
                </label>
                <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 text-xs text-rose-950 leading-relaxed">
                  "{selectedTicket.motivo}"
                </div>
              </div>

              {/* Registro de Notas de la Dupla */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Bitácora de Intervención Confidencial:
                </label>

                {supabaseHabilitado
                  ? notas.length > 0 && (
                      <div className="space-y-1.5 mb-2 max-h-40 overflow-y-auto">
                        {notas.map((n) => (
                          <div key={n.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                            {n.nota}
                            <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                              {n.autor} · {new Date(n.creadoEn).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  : selectedTicket.duplaNotas && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 mb-2">
                        {selectedTicket.duplaNotas}
                        {selectedTicket.atendidoPor && (
                          <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                            Registrado por: {selectedTicket.atendidoPor}
                          </div>
                        )}
                      </div>
                    )}

                {selectedTicket.estado !== 'Resuelto' && (
                  <textarea
                    value={nuevaNota}
                    onChange={(e) => setNuevaNota(e.target.value)}
                    placeholder="Agregar notas de entrevista, acuerdos o derivación con apoderado..."
                    rows={3}
                    maxLength={2000}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50 resize-none"
                  />
                )}

                {supabaseHabilitado && selectedTicket.estado !== 'Resuelto' && (
                  <button
                    onClick={handleGuardarNota}
                    disabled={isLoading || !nuevaNota.trim()}
                    className="mt-1.5 w-full py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white font-bold text-xs"
                  >
                    Guardar nota en la bitácora
                  </button>
                )}
              </div>

              {/* Profesional responsable */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Profesional Responsable:
                </label>
                {supabaseHabilitado ? (
                  <div className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700">
                    {selectedTicket.atendidoPor ?? `Se asignará a ${profesional} al tomar el caso`}
                  </div>
                ) : (
                  <select
                    value={asignadoA}
                    onChange={(e) => setAsignadoA(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                  >
                    <option value="Psicóloga Macarena Soto">Psicóloga Macarena Soto</option>
                    <option value="Trabajador Social Andrés Lagos">Trabajador Social Andrés Lagos</option>
                    <option value="Orientadora Patricia Vega">Orientadora Patricia Vega</option>
                  </select>
                )}
              </div>

              {error && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* Botones de Transición de Estado */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Cambiar Estado del Caso:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedTicket, 'En Atención')}
                    disabled={isLoading || selectedTicket.estado !== 'Pendiente'}
                    className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold text-xs transition-all text-center"
                  >
                    Tomar caso (En Atención)
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedTicket, 'Resuelto')}
                    disabled={isLoading || selectedTicket.estado !== 'En Atención'}
                    className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs transition-all text-center"
                  >
                    Marcar Resuelto
                  </button>
                </div>
                {selectedTicket.estado === 'Resuelto' && (
                  <p className="text-[11px] text-slate-500">Caso cerrado. Las observaciones de cierre quedan en la bitácora.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">Selecciona una alerta para gestionar</p>
              <p className="text-[11px]">Podrás registrar notas de entrevista y cambiar el estado.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
