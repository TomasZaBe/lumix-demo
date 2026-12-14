/**
 * [PORTAL WEB - React + Vite]
 * Ruta: lumix-web/src/App.tsx
 *
 * Portal Web Institucional del Colegio Fénix (Docente, Dupla Psicosocial / Convivencia, Directivo).
 * Proyecto independiente de la app móvil (lumix-mobile): comparten solo la base de datos en Supabase.
 */

import React, { useEffect, useState } from 'react';
import { authService, WebUser } from './services/authService';
import { supabaseHabilitado } from './services/supabase';
import { WebLoginScreen } from './screens/WebLoginScreen';
import { WebPortalContainer } from './screens/WebPortalContainer';

export default function App() {
  const [user, setUser] = useState<WebUser | null>(supabaseHabilitado ? authService.getWebSession() : null);

  useEffect(() => {
    if (supabaseHabilitado) authService.sincronizarSesion().then(setUser);
  }, []);

  if (!supabaseHabilitado) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md bg-white rounded-3xl border border-amber-200 p-6 space-y-2 shadow-sm">
          <h1 className="text-lg font-bold text-slate-800">Falta configurar Supabase</h1>
          <p className="text-sm text-slate-600">
            Copia <code>.env.example</code> como <code>.env.local</code> dentro de <code>lumix-web</code>, completa{' '}
            <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> y vuelve a ejecutar{' '}
            <code>npm run dev</code>.
          </p>
        </div>
      </div>
    );
  }

  if (!user) return <WebLoginScreen onLoginSuccess={setUser} />;

  return (
    <WebPortalContainer
      user={user}
      onLogout={() => {
        authService.logoutWeb();
        setUser(null);
      }}
    />
  );
}
