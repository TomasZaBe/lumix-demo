/**
 * [PROYECTO 2: PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/screens/WebLoginScreen.tsx
 *
 * Pantalla de Login Institucional para el Colegio Fénix:
 * - Exclusivo para Docente Jefe, Dupla Psicosocial y Equipo Directivo / UTP
 * - Protección y auditoría según Ley N° 19.628 y N° 21.430
 */

import React, { useState } from 'react';
import { Shield, Lock, Mail, ArrowRight, GraduationCap, Users, HeartHandshake, CheckCircle2 } from 'lucide-react';
import { WebUser } from '../App';

interface Props {
  onLoginSuccess: (user: WebUser) => void;
}

export const WebLoginScreen: React.FC<Props> = ({ onLoginSuccess }) => {
  const [emailOrRut, setEmailOrRut] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (demoRole?: 'docente' | 'dupla' | 'directivo') => {
    if (demoRole === 'docente' || emailOrRut.includes('castro') || emailOrRut.includes('docente')) {
      onLoginSuccess({
        rut: '13.782.110-2',
        email: 'l.castro@colegiofenix.cl',
        nombre: 'Prof. Lorena Castro',
        cargo: 'Profesora Jefa 1° Medio A',
        rol: 'docente',
        cursoAsignado: '1° Medio A',
        colegio: 'Colegio Fénix - Valparaíso',
      });
      return;
    }

    if (demoRole === 'dupla' || emailOrRut.includes('soto') || emailOrRut.includes('dupla')) {
      onLoginSuccess({
        rut: '16.491.203-K',
        email: 'm.soto@colegiofenix.cl',
        nombre: 'Psicóloga Macarena Soto',
        cargo: 'Dupla Psicosocial / Convivencia Escolar',
        rol: 'dupla',
        colegio: 'Colegio Fénix - Valparaíso',
      });
      return;
    }

    if (demoRole === 'directivo' || emailOrRut.includes('direccion') || emailOrRut.includes('directivo')) {
      onLoginSuccess({
        rut: '11.902.431-7',
        email: 'direccion@colegiofenix.cl',
        nombre: 'Directora Carmen Gloria Valdés',
        cargo: 'Equipo Directivo / UTP',
        rol: 'directivo',
        colegio: 'Colegio Fénix - Valparaíso',
      });
      return;
    }

    setError('Credenciales institucionales no válidas. Ingrese correo @colegiofenix.cl o seleccione un perfil demo.');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side: Institutional Banner */}
        <div className="md:col-span-5 p-8 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl shadow-lg shadow-indigo-500/30">
                🦛
              </div>
              <div>
                <h1 className="font-bold text-base font-heading">Colegio Fénix</h1>
                <p className="text-[10px] text-indigo-300">Valparaíso · Convivencia Escolar</p>
              </div>
            </div>

            <h2 className="text-xl font-bold font-heading leading-tight mb-2">
              Plataforma Web Institucional
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Consola profesional para seguimiento de convivencia escolar, triage de alertas en tiempo real (&lt; 2s SLA) y métricas agregadas del establecimiento.
            </p>

            <div className="space-y-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                  <Users className="w-3.5 h-3.5" />
                </div>
                <span>Docente Jefe: Métricas anónimas del aula</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-3.5 h-3.5" />
                </div>
                <span>Dupla Psicosocial: Triage en tiempo real</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-3.5 h-3.5" />
                </div>
                <span>Directivo / UTP: Tablero de 600 estudiantes</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 text-[11px] text-slate-400 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Cumplimiento Ley N° 19.628 y N° 21.430</span>
          </div>
        </div>

        {/* Right Side: Login Form & Demo Selectors */}
        <div className="md:col-span-7 p-8 bg-slate-900 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold font-heading text-white">
                  Iniciar Sesión Institucional
                </h3>
                <p className="text-xs text-slate-400">
                  Acceso exclusivo para personal autorizado
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo institucional o RUT:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={emailOrRut}
                    onChange={(e) => setEmailOrRut(e.target.value)}
                    placeholder="ejemplo@colegiofenix.cl o 13.782.110-2"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Contraseña:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                  />
                </div>
              </div>

              {error && (
                <div className="p-2.5 bg-rose-950/60 border border-rose-800 rounded-xl text-rose-300 text-xs font-semibold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Acceder al Portal Web</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Logins */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Acceso Rápido por Rol (Demostración 1 Clic):
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleLogin('docente')}
                  className="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
                >
                  <Users className="w-4 h-4 text-teal-400 mb-1.5" />
                  <div className="text-xs font-bold text-slate-200">Docente Jefe</div>
                  <div className="text-[10px] text-slate-400">1° Medio A</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleLogin('dupla')}
                  className="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
                >
                  <HeartHandshake className="w-4 h-4 text-rose-400 mb-1.5" />
                  <div className="text-xs font-bold text-slate-200">Dupla Psicosocial</div>
                  <div className="text-[10px] text-slate-400">Alertas en vivo</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleLogin('directivo')}
                  className="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
                >
                  <GraduationCap className="w-4 h-4 text-indigo-400 mb-1.5" />
                  <div className="text-xs font-bold text-slate-200">Directivo / UTP</div>
                  <div className="text-[10px] text-slate-400">600 alumnos</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
