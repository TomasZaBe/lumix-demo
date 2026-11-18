/**
 * [FRONT-END WEB - React/Vite]
 * Ruta: src/components/web/WebPortalContainer.tsx
 *
 * Contenedor del Portal Web Institucional para usuarios autenticados:
 * - Docente Jefe (1° Medio A)
 * - Dupla Psicosocial / Convivencia Escolar
 * - Equipo Directivo / UTP (Visión 600 estudiantes)
 */

import React, { useState } from 'react';
import { LogOut, Shield, Users, HeartHandshake, GraduationCap, ChevronDown } from 'lucide-react';
import { WebUser } from '../../services/authService';
import { DocenteView } from '../DocenteView';
import { DuplaPsicosocialView } from '../DuplaPsicosocialView';
import { DirectivoView } from '../DirectivoView';

interface WebPortalContainerProps {
  user: WebUser;
  onLogout: () => void;
}

export const WebPortalContainer: React.FC<WebPortalContainerProps> = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState<'docente' | 'dupla' | 'directivo'>(user.rol);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Institutional Web Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between">
          {/* Logo & School Context */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl shadow-md">
              🦛
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold font-heading">
                  Colegio Fénix · Portal Institucional
                </h1>
                <span className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-full border border-slate-700">
                  Web Web/Vite
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Plataforma de Convivencia Escolar y Resguardo Ley N° 19.628 / 21.430
              </p>
            </div>
          </div>

          {/* User profile & Navigation Tabs */}
          <div className="flex items-center gap-3">
            {/* Tab switch for institutional navigation */}
            <div className="hidden md:flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setActiveSection('docente')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  activeSection === 'docente'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Docente Jefe</span>
              </button>

              <button
                onClick={() => setActiveSection('dupla')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-colors relative ${
                  activeSection === 'dupla'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Dupla Psicosocial</span>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              </button>

              <button
                onClick={() => setActiveSection('directivo')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                  activeSection === 'directivo'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Directivo / UTP</span>
              </button>
            </div>

            {/* User Info Badge */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-white">{user.nombre}</div>
                <div className="text-[10px] text-slate-400">{user.cargo}</div>
              </div>

              <button
                onClick={onLogout}
                title="Cerrar sesión institucional"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/50 hover:text-rose-300 text-slate-300 text-xs font-bold transition-colors border border-slate-700"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main View Area */}
      <main className="flex-1 p-4 md:p-6">
        {activeSection === 'docente' && <DocenteView />}
        {activeSection === 'dupla' && <DuplaPsicosocialView />}
        {activeSection === 'directivo' && <DirectivoView />}
      </main>
    </div>
  );
};
