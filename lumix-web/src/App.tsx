/**
 * [PROYECTO 2: PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/App.tsx
 *
 * Portal Web Institucional del Colegio Fénix:
 * - Flujo de Login Institucional obligatorio para Docentes, Dupla Psicosocial y Directivos
 * - Dashboards específicos con políticas de privacidad Ley N° 19.628 y N° 21.430
 */

import React, { useState } from 'react';
import { WebLoginScreen } from './screens/WebLoginScreen';
import { DocenteDashboard } from './screens/DocenteDashboard';
import { DuplaDashboard } from './screens/DuplaDashboard';
import { DirectivoDashboard } from './screens/DirectivoDashboard';
import { Users, HeartHandshake, GraduationCap, LogOut, Shield } from 'lucide-react';

export interface WebUser {
  rut: string;
  email: string;
  nombre: string;
  cargo: string;
  rol: 'docente' | 'dupla' | 'directivo';
  cursoAsignado?: string;
  colegio: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<WebUser | null>(null);
  const [activeTab, setActiveTab] = useState<'docente' | 'dupla' | 'directivo'>('docente');

  const handleLogin = (user: WebUser) => {
    setCurrentUser(user);
    setActiveTab(user.rol);
  };

  if (!currentUser) {
    return <WebLoginScreen onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800">
      {/* Header Institucional con Navegación y Logout */}
      <header className="bg-slate-900 text-white px-4 sm:px-6 py-2.5 flex items-center justify-between border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl shadow-md">
            🦛
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm sm:text-base font-heading">
                Colegio Fénix · Portal Institucional
              </h1>
              <span className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-full border border-slate-700">
                React + Vite
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Convivencia Escolar y Resguardo Ley N° 19.628 / 21.430
            </p>
          </div>
        </div>

        {/* Navigation Tabs between institutional sections */}
        <div className="hidden md:flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('docente')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'docente' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Docente Jefe</span>
          </button>

          <button
            onClick={() => setActiveTab('dupla')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'dupla' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Dupla Psicosocial</span>
          </button>

          <button
            onClick={() => setActiveTab('directivo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'directivo' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Directivo / UTP</span>
          </button>
        </div>

        {/* User Info & Logout Button */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="block text-xs font-bold text-white">{currentUser.nombre}</span>
            <span className="block text-[10px] text-slate-400">{currentUser.cargo}</span>
          </div>

          <button
            onClick={() => setCurrentUser(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-300 text-xs font-bold transition-colors border border-slate-700"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-6">
        {activeTab === 'docente' && <DocenteDashboard user={currentUser} />}
        {activeTab === 'dupla' && <DuplaDashboard user={currentUser} />}
        {activeTab === 'directivo' && <DirectivoDashboard user={currentUser} />}
      </main>
    </div>
  );
}
