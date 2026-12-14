/**
 * [PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/screens/DirectivoView.tsx
 *
 * MÓDULO 1: Matriz de Roles (Equipo Directivo / UTP)
 * - Tablero institucional consolidado para los 600 estudiantes del Colegio Fénix
 * - Distribución del semáforo socioemocional por niveles escolares (7° Básico a 4° Medio)
 * - Emisión de comunicados masivos directivos (unidireccionales)
 * - Resguardo estricto de privacidad según Ley N° 19.628 y N° 21.430
 */

import React, { useState } from 'react';
import { comunicadosService } from '../services/comunicados';
import { supabaseHabilitado } from '../services/supabase';
import {
  GraduationCap,
  TrendingUp,
  BarChart3,
  Users,
  Megaphone,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';

interface NivelStats {
  nivel: string;
  total: number;
  verde: number;
  amarillo: number;
  rojo: number;
}

const NIVELES_DATA: NivelStats[] = [
  { nivel: '7° Básico', total: 95, verde: 68, amarillo: 22, rojo: 10 },
  { nivel: '8° Básico', total: 98, verde: 62, amarillo: 26, rojo: 12 },
  { nivel: '1° Medio', total: 104, verde: 58, amarillo: 29, rojo: 13 },
  { nivel: '2° Medio', total: 101, verde: 61, amarillo: 27, rojo: 12 },
  { nivel: '3° Medio', total: 102, verde: 69, amarillo: 22, rojo: 9 },
  { nivel: '4° Medio', total: 100, verde: 66, amarillo: 24, rojo: 10 },
];

export const DirectivoView: React.FC = () => {
  const [comunicadoTitulo, setComunicadoTitulo] = useState('');
  const [comunicadoTexto, setComunicadoTexto] = useState('');
  const [comunicadoEnviado, setComunicadoEnviado] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [publicando, setPublicando] = useState(false);

  const handleEmitMassNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comunicadoTexto.trim() || !comunicadoTitulo.trim() || publicando) return;
    setPublicando(true);
    setErrorEnvio(null);
    try {
      const ms = await comunicadosService.publicarComunicado(comunicadoTitulo, comunicadoTexto, 'general');
      setComunicadoEnviado(
        supabaseHabilitado
          ? `Comunicado institucional publicado en ${ms} ms para todos los estudiantes y apoderados del Colegio Fénix.`
          : 'Comunicado institucional enviado a los 600 alumnos y apoderados del Colegio Fénix.'
      );
      setComunicadoTitulo('');
      setComunicadoTexto('');
      setTimeout(() => setComunicadoEnviado(null), 5000);
    } catch (err) {
      setErrorEnvio(err instanceof Error ? err.message : 'No se pudo publicar el comunicado.');
    } finally {
      setPublicando(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-2">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-300" /> Dirección & UTP · Colegio Fénix
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-heading">
              Tablero Institucional de Clima Escolar
            </h2>
            <p className="text-xs text-indigo-200 mt-0.5">
              Matrícula Total: 600 estudiantes · Región de Valparaíso, Chile
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center">
              <span className="block text-[10px] text-indigo-200 uppercase font-semibold">
                Participación Hoy
              </span>
              <span className="text-xl font-black text-emerald-300">468 (78%)</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-center">
              <span className="block text-[10px] text-indigo-200 uppercase font-semibold">
                SLA Semáforo
              </span>
              <span className="text-xl font-black text-amber-300">32 seg</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xl">
            64%
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Nivel Verde Global
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              300 estudiantes reportan tranquilidad y motivación escolar.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xl">
            25%
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Nivel Amarillo Preventivo
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              117 estudiantes reportan fatiga o estrés por pruebas.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xl">
            11%
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Nivel Rojo en Seguimiento
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              51 estudiantes atendidos prioritariamente por la Dupla Psicosocial.
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown By School Levels (7° Básico a 4° Medio) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 font-heading">
              Distribución Emocional Consolidada por Niveles
            </h3>
            <p className="text-xs text-slate-500">
              Datos 100% anonimizados según Ley N° 19.628 para la toma de decisiones institucionales
            </p>
          </div>
        </div>

        <div className="space-y-3.5 pt-2">
          {NIVELES_DATA.map((item) => (
            <div key={item.nivel} className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-2">
                <span className="text-sm font-heading">{item.nivel}</span>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="text-emerald-700">Verde: {item.verde}%</span>
                  <span className="text-amber-700">Amarillo: {item.amarillo}%</span>
                  <span className="text-rose-700">Rojo: {item.rojo}%</span>
                  <span className="text-slate-400 font-normal">({item.total} est.)</span>
                </div>
              </div>

              {/* Stacked Percentage Bar */}
              <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden flex">
                <div style={{ width: `${item.verde}%` }} className="bg-emerald-500 h-full" />
                <div style={{ width: `${item.amarillo}%` }} className="bg-amber-400 h-full" />
                <div style={{ width: `${item.rojo}%` }} className="bg-rose-500 h-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emisión de Comunicado Masivo Directivo */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800 font-heading">
              Emitir Comunicado Oficial de Dirección
            </h4>
            <p className="text-xs text-slate-500">
              Mensaje unidireccional transmitido a los 600 estudiantes y sus apoderados.
            </p>
          </div>
        </div>

        <form onSubmit={handleEmitMassNotice} className="space-y-3 pt-1">
          <input
            value={comunicadoTitulo}
            onChange={(e) => setComunicadoTitulo(e.target.value)}
            maxLength={120}
            placeholder="Título (ej: 📢 Día de la Convivencia Escolar)"
            className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
          />
          <textarea
            value={comunicadoTexto}
            onChange={(e) => setComunicadoTexto(e.target.value)}
            placeholder="Escribir comunicado institucional (ej: Conmemoración del Día de la Convivencia Escolar y actividades lúdicas)..."
            rows={3}
            className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 resize-none"
          />

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              * El mensaje se publicará sin posibilidad de réplica abierta para evitar ciberacoso.
            </span>
            <button
              type="submit"
              disabled={!comunicadoTexto.trim() || !comunicadoTitulo.trim() || publicando}
              className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all"
            >
              {publicando ? 'Publicando...' : 'Emitir Comunicado Masivo'}
            </button>
          </div>
        </form>

        {comunicadoEnviado && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {comunicadoEnviado}
          </div>
        )}
        {errorEnvio && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-bold">
            No se publicó: {errorEnvio}
          </div>
        )}
      </div>
    </div>
  );
};
