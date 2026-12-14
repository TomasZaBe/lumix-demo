/**
 * [FRONT-END WEB - React/Vite]
 * Ruta: src/components/web/WebLoginScreen.tsx
 *
 * Pantalla de Login Institucional para el Portal Web:
 * - Exclusivo para Docente Jefe, Dupla Psicosocial y Equipo Directivo / UTP
 * - Acceso con credenciales institucionales (@colegiofenix.cl o RUT)
 * - Restricciones de privacidad y auditoría de accesos
 */

import React, { useState } from 'react';
import { Shield, Lock, Mail, ArrowRight, GraduationCap, Users, HeartHandshake } from 'lucide-react';
import { authService, WebUser } from '../../services/authService';
import { formatearUsuario, validarUsuario, validarClave, USUARIO_LARGO_MAX, CLAVE_LARGO_MAX } from '../../utils/rut';

interface WebLoginScreenProps {
  onLoginSuccess: (user: WebUser) => void;
}

export const WebLoginScreen: React.FC<WebLoginScreenProps> = ({ onLoginSuccess }) => {
  const [emailOrRut, setEmailOrRut] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ingresando, setIngresando] = useState(false);

  const ingresar = async (usuario: string, clave: string) => {
    setError(null);
    // Validación local antes de enviar nada a Supabase
    const errorDatos = validarUsuario(usuario) ?? validarClave(clave);
    if (errorDatos) {
      setError(errorDatos);
      return;
    }
    setIngresando(true);
    try {
      const res = await authService.loginWeb(usuario, clave);
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setError(res.error || 'Credenciales institucionales incorrectas.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setIngresando(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ingresar(emailOrRut, password);
  };

  const handleQuickDemo = (userEmail: string, pass: string) => {
    setEmailOrRut(userEmail);
    setPassword(pass);
    ingresar(userEmail, pass);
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
              Plataforma Web de Gestión Socioemocional
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Consola institucional para seguimiento de clima escolar, triage de alertas en tiempo real y métricas agregadas del establecimiento.
            </p>

            <div className="space-y-2.5 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Docente Jefe: Métricas anónimas de aula</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>Dupla Psicosocial: Alertas en &lt; 2s</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>Directivo / UTP: Tablero de 600 estudiantes</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 text-[11px] text-slate-400">
            Cumplimiento normativo Ley N° 19.628 y Ley N° 21.430.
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
                  Ingresa tus credenciales profesionales
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <Shield className="w-4 h-4" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo institucional o RUT:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={emailOrRut}
                    onChange={(e) => setEmailOrRut(formatearUsuario(e.target.value))}
                    maxLength={USUARIO_LARGO_MAX}
                    autoComplete="username"
                    placeholder="ejemplo@colegiofenix.cl o 13.782.110-9"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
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
                    maxLength={CLAVE_LARGO_MAX}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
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
                disabled={ingresando}
                className="w-full py-2.5 disabled:opacity-60 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>{ingresando ? 'Verificando credenciales...' : 'Acceder al Portal Web'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Logins for Testing */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Acceso Rápido por Rol (Demostración):
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('l.castro@colegiofenix.cl', 'docente123')}
                  className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-left transition-colors"
                >
                  <Users className="w-4 h-4 text-teal-400 mb-1" />
                  <div className="text-[11px] font-bold text-slate-200">Docente Jefe</div>
                  <div className="text-[9px] text-slate-400">1° Medio A</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemo('m.soto@colegiofenix.cl', 'dupla123')}
                  className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-left transition-colors"
                >
                  <HeartHandshake className="w-4 h-4 text-rose-400 mb-1" />
                  <div className="text-[11px] font-bold text-slate-200">Dupla Psicosocial</div>
                  <div className="text-[9px] text-slate-400">Alertas en vivo</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemo('direccion@colegiofenix.cl', 'directivo123')}
                  className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-left transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-indigo-400 mb-1" />
                  <div className="text-[11px] font-bold text-slate-200">Directivo / UTP</div>
                  <div className="text-[9px] text-slate-400">600 alumnos</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
