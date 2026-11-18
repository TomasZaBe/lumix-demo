/**
 * [PROYECTO 2: PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/screens/DuplaDashboard.tsx
 *
 * Consola Web de la Dupla Psicosocial / Convivencia Escolar:
 * - Triage y gestión de tickets de alerta socioemocional en tiempo real (< 2s SLA)
 * - Identidades individuales y notas de intervención clínica confidencial (Ley N° 21.430)
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Search,
  Filter,
} from 'lucide-react';
import { WebUser } from '../App';

interface Ticket {
  id: string;
  estudiante: string;
  curso: string;
  rut: string;
  motivo: string;
  prioridad: 'Crítica' | 'Alta' | 'Media';
  estado: 'Pendiente' | 'En Atención' | 'Resuelto';
  hora: string;
  notas?: string;
  atendidoPor?: string;
}

export const DuplaDashboard: React.FC<{ user: WebUser }> = ({ user }) => {
  const [tickets, setTickets] = useState<Ticket[]>([
    {
      id: 'TCK-2026-081',
      estudiante: 'Constanza Morales Araya',
      curso: '1° Medio B',
      rut: '21.482.901-3',
      motivo: 'Alerta activada: "Necesito hablar con alguien urgente por crisis de angustia en recreo"',
      prioridad: 'Crítica',
      estado: 'Pendiente',
      hora: '14:22 hrs',
    },
    {
      id: 'TCK-2026-080',
      estudiante: 'Sebastián Valenzuela Díaz',
      curso: '8° Básico A',
      rut: '22.091.314-K',
      motivo: 'Alerta preventiva: Convivencia y aislamiento en patio',
      prioridad: 'Alta',
      estado: 'En Atención',
      hora: '11:05 hrs',
      notas: 'Se citó a entrevista en sala de convivencia para segundo bloque.',
      atendidoPor: 'Psicóloga Macarena Soto',
    },
    {
      id: 'TCK-2026-079',
      estudiante: 'Vicente Gallardo Palma',
      curso: '2° Medio A',
      rut: '21.931.002-8',
      motivo: 'Consulta de derivación vocacional y sobrecarga académica',
      prioridad: 'Media',
      estado: 'Resuelto',
      hora: '09:15 hrs',
      notas: 'Se aplicó pauta de estudio y sesión de respiración. Se coordinó con profesor jefe.',
      atendidoPor: 'Trabajador Social Andrés Lagos',
    },
  ]);

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(tickets[0]);
  const [filterEstado, setFilterEstado] = useState<'Todos' | 'Pendiente' | 'En Atención' | 'Resuelto'>('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [nuevaNota, setNuevaNota] = useState('');

  const updateStatus = (ticketId: string, nuevoEstado: 'Pendiente' | 'En Atención' | 'Resuelto') => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              estado: nuevoEstado,
              notas: nuevaNota.trim() || t.notas,
              atendidoPor: user.nombre,
            }
          : t
      )
    );
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              estado: nuevoEstado,
              notas: nuevaNota.trim() || prev.notas,
              atendidoPor: user.nombre,
            }
          : null
      );
    }
    setNuevaNota('');
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesEstado = filterEstado === 'Todos' || t.estado === filterEstado;
    const matchesSearch =
      t.estudiante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.rut.includes(searchTerm) ||
      t.curso.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesEstado && matchesSearch;
  });

  const pendientesCount = tickets.filter((t) => t.estado === 'Pendiente').length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Banner Principal */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-300 animate-pulse" /> Consola de Convivencia Escolar
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-heading">
            Triage de Alertas Socioemocionales en Tiempo Real
          </h2>
          <p className="text-xs text-rose-100 mt-0.5">
            Colegio Fénix · Protocolo de Acompañamiento y Resguardo Ley N° 21.430
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 text-center">
            <span className="block text-[10px] text-rose-200 uppercase font-semibold">
              SLA Despacho
            </span>
            <span className="text-xl font-black text-emerald-300">&lt; 2 seg</span>
          </div>

          <div className="bg-rose-500/40 backdrop-blur-md p-3.5 rounded-2xl border border-rose-400 text-center">
            <span className="block text-[10px] text-rose-200 uppercase font-semibold">
              Pendientes
            </span>
            <span className="text-xl font-black text-white">{pendientesCount} casos</span>
          </div>
        </div>
      </div>

      {/* Grid de Casos y Detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Columna Izquierda: Filtros y Tickets (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Barra de Búsqueda y Filtros */}
          <div className="flex flex-col sm:flex-row items-center gap-2 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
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

            <div className="flex gap-1 w-full sm:w-auto">
              {(['Todos', 'Pendiente', 'En Atención', 'Resuelto'] as const).map((estado) => (
                <button
                  key={estado}
                  onClick={() => setFilterEstado(estado)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterEstado === estado
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {estado}
                </button>
              ))}
            </div>
          </div>

          {/* Listado */}
          <div className="space-y-2.5">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedTicket?.id === ticket.id
                    ? 'border-rose-500 bg-rose-50/50 shadow-md ring-2 ring-rose-200'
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
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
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

                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {ticket.hora}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900">
                  {ticket.estudiante} ({ticket.curso})
                </h4>
                <p className="text-xs text-slate-500">RUT: {ticket.rut}</p>

                <p className="text-xs text-slate-700 mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  "{ticket.motivo}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Columna Derecha: Gestión del Caso (5 cols) */}
        <div className="lg:col-span-5">
          {selectedTicket ? (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 sticky top-6">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs font-bold text-rose-600">{selectedTicket.id}</span>
                  <h3 className="text-base font-bold text-slate-800 font-heading">
                    {selectedTicket.estudiante}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedTicket.curso} · RUT: {selectedTicket.rut}</p>
                </div>
                <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 font-bold text-xs rounded-full">
                  {selectedTicket.estado}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Reporte del Estudiante:
                </label>
                <div className="p-3 bg-rose-50/70 border border-rose-100 rounded-xl text-xs text-rose-950">
                  "{selectedTicket.motivo}"
                </div>
              </div>

              {selectedTicket.notas && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Bitácora Registrada:
                  </label>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
                    <p>{selectedTicket.notas}</p>
                    {selectedTicket.atendidoPor && (
                      <span className="block text-[10px] text-slate-400 mt-1 font-semibold">
                        Por: {selectedTicket.atendidoPor}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Agregar Nota Confidencial:
                </label>
                <textarea
                  value={nuevaNota}
                  onChange={(e) => setNuevaNota(e.target.value)}
                  placeholder="Acuerdos de sesión, citación apoderado o derivación médica..."
                  rows={3}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Cambiar Estado del Caso:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => updateStatus(selectedTicket.id, 'En Atención')}
                    className="py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs"
                  >
                    Tomar caso (En Atención)
                  </button>
                  <button
                    onClick={() => updateStatus(selectedTicket.id, 'Resuelto')}
                    className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    Marcar Resuelto
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Selecciona una alerta para gestionar.</p>
          )}
        </div>
      </div>
    </div>
  );
};
