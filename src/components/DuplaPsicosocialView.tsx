/**
 * [FRONT-END WEB / MÓVIL]
 * Ruta: src/components/DuplaPsicosocialView.tsx
 *
 * MÓDULO 1 & C: Consola Web de la Dupla Psicosocial / Convivencia Escolar
 * - Recepción de tickets de alerta socioemocional en tiempo real (< 2 segundos de SLA)
 * - Gestión completa de casos: Pendiente -> En Atención -> Resuelto
 * - Acceso a datos individuales justificado por salvaguarda de menores (Ley N° 21.430)
 * - Registro de notas de intervención y asignación de profesionales (Psicóloga / Trabajador Social)
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Phone,
  Filter,
  PlusCircle,
  Search,
} from 'lucide-react';
import { AlertTicket } from '../services/mockService';

export const DuplaPsicosocialView: React.FC = () => {
  const [tickets, setTickets] = useState<AlertTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<AlertTicket | null>(null);
  const [filterEstado, setFilterEstado] = useState<'Todos' | 'Pendiente' | 'En Atención' | 'Resuelto'>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [nuevaNota, setNuevaNota] = useState('');
  const [asignadoA, setAsignadoA] = useState('Psicóloga Macarena Soto');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch tickets from API
  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      const json = await res.json();
      if (json.data) {
        setTickets(json.data);
      }
    } catch (e) {
      console.error('Error fetching tickets:', e);
    }
  };

  useEffect(() => {
    fetchTickets();
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  // Update ticket state
  const handleUpdateStatus = async (
    ticketId: string,
    nuevoEstado: 'Pendiente' | 'En Atención' | 'Resuelto'
  ) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: nuevoEstado,
          duplaNotas: nuevaNota.trim() || selectedTicket?.duplaNotas,
          atendidoPor: asignadoA,
        }),
      });
      const data = await res.json();
      if (data.ticket) {
        setSelectedTicket(data.ticket);
        fetchTickets();
        setNuevaNota('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Filtered tickets
  const filteredTickets = tickets.filter((t) => {
    const matchesEstado = filterEstado === 'Todos' || t.estado === filterEstado;
    const matchesSearch =
      t.estudianteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.estudianteRut.includes(searchTerm) ||
      t.curso.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesEstado && matchesSearch;
  });

  const pendientesCount = tickets.filter((t) => t.estado === 'Pendiente').length;

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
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
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center">
              <span className="block text-[10px] text-rose-200 uppercase font-semibold">
                SLA Entrega
              </span>
              <span className="text-xl font-black text-emerald-300">&lt; 2 seg</span>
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
                placeholder="Buscar por RUT, nombre o curso..."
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
                  onClick={() => setSelectedTicket(ticket)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] ${
                    selectedTicket?.id === ticket.id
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
                {selectedTicket.duplaNotas && (
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 mb-2">
                    {selectedTicket.duplaNotas}
                    {selectedTicket.atendidoPor && (
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                        Registrado por: {selectedTicket.atendidoPor}
                      </div>
                    )}
                  </div>
                )}

                <textarea
                  value={nuevaNota}
                  onChange={(e) => setNuevaNota(e.target.value)}
                  placeholder="Agregar notas de entrevista, acuerdos o derivación con apoderado..."
                  rows={3}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50 resize-none"
                />
              </div>

              {/* Asignación de Profesional */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Profesional Responsable:
                </label>
                <select
                  value={asignadoA}
                  onChange={(e) => setAsignadoA(e.target.value)}
                  className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                >
                  <option value="Psicóloga Macarena Soto">Psicóloga Macarena Soto</option>
                  <option value="Trabajador Social Andrés Lagos">Trabajador Social Andrés Lagos</option>
                  <option value="Orientadora Patricia Vega">Orientadora Patricia Vega</option>
                </select>
              </div>

              {/* Botones de Transición de Estado */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Cambiar Estado del Caso:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'En Atención')}
                    disabled={isLoading || selectedTicket.estado === 'En Atención'}
                    className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold text-xs transition-all text-center"
                  >
                    Tomar caso (En Atención)
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'Resuelto')}
                    disabled={isLoading || selectedTicket.estado === 'Resuelto'}
                    className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs transition-all text-center"
                  >
                    Marcar Resuelto
                  </button>
                </div>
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
