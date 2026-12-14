/**
 * [FRONT-END MÓVIL - Expo/React Native]
 * Ruta: src/components/mobile/MobileLoginScreen.tsx
 *
 * Pantalla de Login Nativa para la Aplicación Móvil:
 * - Diseñada para Estudiantes y Apoderados del Colegio Fénix
 * - Autenticación por RUT contra el padrón escolar (sin requerir correos electrónicos a menores de edad)
 * - Cumplimiento estricto de la Ley N° 19.628 y Ley N° 21.430
 */

import React, { useState } from 'react';
import { Smartphone, ShieldCheck, UserCheck, KeyRound, ArrowRight, Sparkles } from 'lucide-react';
import { authService, MobileUser } from '../../services/authService';
import { formatearRut, validarRut, validarClave, RUT_LARGO_MAX, CLAVE_LARGO_MAX } from '../../utils/rut';

interface MobileLoginScreenProps {
  onLoginSuccess: (user: MobileUser) => void;
}

export const MobileLoginScreen: React.FC<MobileLoginScreenProps> = ({ onLoginSuccess }) => {
  const [tab, setTab] = useState<'estudiante' | 'apoderado'>('estudiante');
  const [rut, setRut] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ingresando, setIngresando] = useState(false);

  const ingresar = async (r: string, s: string, t: 'estudiante' | 'apoderado') => {
    setError(null);
    // Validación local antes de enviar nada a Supabase
    const errorDatos = validarRut(r) ?? validarClave(s);
    if (errorDatos) {
      setError(errorDatos);
      return;
    }
    setIngresando(true);
    try {
      const res = await authService.loginMobile(r, s, t);
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setError(res.error || 'Credenciales inválidas.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setIngresando(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ingresar(rut, secret, tab);
  };

  const handleQuickLogin = (demoRut: string, demoSecret: string, demoTab: 'estudiante' | 'apoderado') => {
    setTab(demoTab);
    setRut(demoRut);
    setSecret(demoSecret);
    ingresar(demoRut, demoSecret, demoTab);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-indigo-600 via-indigo-700 to-slate-900 text-white p-5 justify-between overflow-y-auto">
      {/* Brand Header */}
      <div className="pt-4 text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center text-4xl shadow-xl border border-white/20 mb-3 animate-bounce">
          🦛
        </div>
        <h2 className="text-2xl font-bold font-heading tracking-tight">
          Lumix Convivencia
        </h2>
        <p className="text-xs text-indigo-200 mt-0.5">
          Colegio Fénix · Valparaíso
        </p>

        {/* Tab selector */}
        <div className="flex bg-slate-950/40 p-1 rounded-2xl border border-white/10 mt-5">
          <button
            type="button"
            onClick={() => {
              setTab('estudiante');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              tab === 'estudiante'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            Estudiante
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('apoderado');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              tab === 'apoderado'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            Apoderado
          </button>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl p-5 text-slate-800 shadow-2xl my-4">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {tab === 'estudiante' ? 'RUT del Estudiante:' : 'RUT del Apoderado:'}
            </label>
            <input
              type="text"
              value={rut}
              onChange={(e) => setRut(formatearRut(e.target.value))}
              maxLength={RUT_LARGO_MAX}
              placeholder="Ej: 21.849.201-0"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {tab === 'estudiante' ? 'Contraseña (Demo: lumix1234):' : 'Contraseña (Demo: fenix2026):'}
            </label>
            <input
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              maxLength={CLAVE_LARGO_MAX}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-slate-50"
            />
          </div>

          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={ingresando}
            className="w-full py-3 disabled:opacity-60 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-1.5 active:scale-95"
          >
            <span>{ingresando ? 'Verificando...' : 'Ingresar a la App Móvil'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
            Accesos Rápidos Demo:
          </span>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('21.849.201-0', 'lumix1234', 'estudiante')}
              className="w-full text-left p-2 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-indigo-900 text-[11px] font-medium flex items-center justify-between"
            >
              <span>🧑‍🎓 Lucas Tapia (1° Medio A)</span>
              <span className="font-bold text-indigo-600">Entrar →</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('14.821.903-6', 'fenix2026', 'apoderado')}
              className="w-full text-left p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-medium flex items-center justify-between"
            >
              <span>👩‍👦 Marcela González (Apoderada)</span>
              <span className="font-bold text-amber-700">Entrar →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer / Privacy notice */}
      <div className="text-center text-[10px] text-indigo-200/80 pb-2">
        <p className="flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          Sin correo para menores · Ley N° 19.628 y N° 21.430
        </p>
      </div>
    </div>
  );
};
