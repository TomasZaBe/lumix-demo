/**
 * [PROYECTO 2: PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/screens/DocenteDashboard.tsx
 *
 * Panel del Docente / Profesor Jefe (1° Medio A):
 * - Métricas agregadas y anónimas de aula según Ley N° 19.628 y N° 21.430
 * - Prohibición de acceso a datos individuales privados
 * - Emisión de comunicados unidireccionales de curso
 */

import React, { useState } from 'react';
import {
  Users,
  Smile,
  AlertTriangle,
  Frown,
  Lock,
  Send,
  CheckCircle2,
  Calendar,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { WebUser } from '../App';

export const DocenteDashboard: React.FC<{ user: WebUser }> = ({ user }) => {
  const [comunicado, setComunicado] = useState('');
  const [enviado, setEnviado] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comunicado.trim()) return;
    setEnviado(true);
    setComunicado('');
    setTimeout(() => setEnviado(false), 3500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-2">
            <Users className="w-3.5 h-3.5 text-teal-200" /> Portal Docente · Profesor Jefe
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-heading">
            {user.nombre} — {user.cursoAsignado || '1° Medio A'}
          </h2>
          <p className="text-xs text-teal-100 mt-0.5">
            Colegio Fénix · Valparaíso · 38 estudiantes matriculados (89% participación hoy)
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 text-center">
          <span className="block text-[11px] text-teal-200 uppercase font-semibold">
            Tiempo Promedio Check-in
          </span>
          <span className="text-2xl font-black text-emerald-300">
            31 seg (&lt; 45s)
          </span>
        </div>
      </div>

      {/* RLS Privacy Guarantee Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <strong>Protección de Datos y Privacidad Asimétrica (Ley N° 19.628 y N° 21.430):</strong>{' '}
          Como docente, usted accede únicamente a estadísticas agregadas del aula para orientar la labor formativa y pedagógica. Los datos individuales de estudiantes en nivel rojo o solicitudes de apoyo son de uso exclusivo y reservado de la Dupla Psicosocial.
        </div>
      </div>

      {/* Grid: Métricas Agregadas del Aula */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Distribución Semáforo */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 font-heading flex items-center justify-between">
            <span>Distribución de Ánimo Hoy</span>
            <span className="text-xs font-normal text-slate-500">34 respuestas</span>
          </h4>

          <div className="space-y-3">
            {/* Verde */}
            <div>
              <div className="flex justify-between text-xs font-bold text-emerald-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Smile className="w-4 h-4 text-emerald-600" /> Verde (Tranquilo/Feliz)
                </span>
                <span>62% (21 alum.)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '62%' }} />
              </div>
            </div>

            {/* Amarillo */}
            <div>
              <div className="flex justify-between text-xs font-bold text-amber-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Amarillo (Cansado/Inquieto)
                </span>
                <span>26% (9 alum.)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '26%' }} />
              </div>
            </div>

            {/* Rojo */}
            <div>
              <div className="flex justify-between text-xs font-bold text-rose-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Frown className="w-4 h-4 text-rose-600" /> Rojo (Abrumado/Triste)
                </span>
                <span>12% (4 alum.)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: '12%' }} />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-100">
            * Se sugiere iniciar la primera hora con una pausa activa de respiración 4-7-8 guiada por Lumix.
          </p>
        </div>

        {/* Card 2: Sub-emociones Más Reportadas */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 font-heading">
            Factores Escolares Relevantes
          </h4>

          <div className="space-y-3">
            {[
              { factor: 'Evaluaciones y Carga de Pruebas', porcentaje: 48, bar: 'bg-indigo-500' },
              { factor: 'Clima entre Compañeros', porcentaje: 24, bar: 'bg-teal-500' },
              { factor: 'Cansancio Físico / Sueño', porcentaje: 16, bar: 'bg-sky-500' },
              { factor: 'Otros Factores Personales', porcentaje: 12, bar: 'bg-slate-400' },
            ].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-0.5">
                  <span>{item.factor}</span>
                  <span className="font-bold">{item.porcentaje}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.porcentaje}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-indigo-50/70 rounded-2xl border border-indigo-100 text-xs text-indigo-900 leading-snug">
            💡 <strong>Recomendación pedagógica:</strong> Las evaluaciones de matemáticas y química de este viernes concentran la inquietud del grupo.
          </div>
        </div>

        {/* Card 3: Emisión de Comunicado Oficial de Curso */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 font-heading">
              Enviar Comunicado al Curso
            </h4>
            <p className="text-[11px] text-slate-500">
              Canal unidireccional directo a las apps de estudiantes y apoderados.
            </p>

            <form onSubmit={handleSend} className="mt-3 space-y-2">
              <textarea
                value={comunicado}
                onChange={(e) => setComunicado(e.target.value)}
                placeholder="Ej: Estimados: recuerden traer ropa deportiva para la jornada de vida saludable..."
                rows={3}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50/50 resize-none"
              />

              <button
                type="submit"
                disabled={!comunicado.trim()}
                className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-teal-100 transition-all flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Publicar en Bandeja de Curso
              </button>
            </form>
          </div>

          {enviado && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Comunicado publicado con éxito
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
