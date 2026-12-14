/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/StudentMobileView.tsx
 *
 * Pantalla principal del estudiante (HomeScreen de Expo/React Native):
 * - Mascota virtual "Lumix el Hipopótamo"
 * - Barras de Energía/Alimento (0-100%) y Ánimo/Felicidad (0-100%)
 * - Nivel, Experiencia (XP) y Racha de días
 * - Acceso a Semáforo Diario (< 45s), Chatbot Lumix, Tips 4-7-8, Tienda y Comunicados
 * - Mini-juegos con Lumix: "Lumix Vuela" y "Memorice de emociones"
 * - Botón de Alerta Socioemocional ("🚨 Necesito hablar con alguien")
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  Zap,
  Sparkles,
  ShieldAlert,
  MessageCircle,
  Wind,
  Bell,
  ShoppingBag,
  Flame,
  Award,
  LogOut,
} from 'lucide-react';
import { LumixAvatar } from './LumixAvatar';
import { mockService, LumixState, StudentProfile, semaforoRespondidoHoy } from '../services/mockService';

interface StudentMobileViewProps {
  onOpenSemaforo: () => void;
  onOpenAlert: () => void;
  onOpenChat: () => void;
  onOpenTips: () => void;
  onOpenTienda: () => void;
  onOpenComunicados: () => void;
  onOpenVuelo: () => void;
  onOpenMemorice: () => void;
  comunicadosNoLeidos?: number;
  lumixState: LumixState;
  onStateUpdate: (state: LumixState) => void;
  onLogout?: () => void;
}

export const StudentMobileView: React.FC<StudentMobileViewProps> = ({
  onOpenSemaforo,
  onOpenAlert,
  onOpenChat,
  onOpenTips,
  onOpenTienda,
  onOpenComunicados,
  onOpenVuelo,
  onOpenMemorice,
  comunicadosNoLeidos = 0,
  lumixState,
  onStateUpdate,
  onLogout,
}) => {
  const student = mockService.getStudent();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handlePetInteraction = (action: 'feed' | 'pet' | 'hydrate' | 'breathe') => {
    const res = mockService.interactWithLumix(action);
    onStateUpdate(res.state);
    setToastMessage(res.message);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Check if semaforo was answered today
  const hasAnsweredSemaforoToday = semaforoRespondidoHoy(lumixState);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-sky-100/70 via-indigo-50/50 to-slate-100 overflow-y-auto pb-6">
      {/* Student App Bar */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-indigo-100/70 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {student.nombre.charAt(0)}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 leading-tight">
              {student.nombre}
            </h4>
            <p className="text-[10px] text-slate-500">
              {student.curso} · RUT: {student.rut}
            </p>
          </div>
        </div>

        {/* Header Badges (Coins, Streak, Notifications) */}
        <div className="flex items-center gap-1.5">
          {/* Streak */}
          <div
            title="Días consecutivos de check-in emocional"
            className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold"
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{lumixState.streakDays}d</span>
          </div>

          {/* Coins */}
          <button
            onClick={onOpenTienda}
            title="Monedas Lumix (no monetizables)"
            className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold hover:bg-indigo-100 transition-colors"
          >
            🪙 <span>{lumixState.coins}</span>
          </button>

          {/* Comunicados Bell */}
          <button
            onClick={onOpenComunicados}
            className="relative p-1.5 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {comunicadosNoLeidos > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold leading-[15px] text-center">
                {comunicadosNoLeidos}
              </span>
            )}
          </button>

          {/* Logout button */}
          {onLogout && (
            <button
              onClick={onLogout}
              title="Cerrar sesión"
              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-0.5"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Toast Alert Feedback */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-2 px-3 py-1.5 bg-indigo-600 text-white text-[11px] font-semibold rounded-xl text-center shadow-md shadow-indigo-200"
        >
          {toastMessage}
        </motion.div>
      )}

      {/* Main Pet Experience Card */}
      <div className="p-4 space-y-4">
        {/* Lumix Habitat Card */}
        <div className="relative rounded-3xl bg-gradient-to-b from-white/95 to-sky-50/90 border border-sky-100/90 shadow-sm p-4 text-center overflow-hidden">
          {/* Header Title with Pet State */}
          <div className="flex items-center justify-between mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
              <Award className="w-3 h-3 text-indigo-600" /> {lumixState.title}
            </span>

            <button
              onClick={onOpenTienda}
              className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-indigo-600 bg-white px-2 py-0.5 rounded-full border border-slate-200 shadow-2xs"
            >
              <ShoppingBag className="w-3 h-3" /> Tienda
            </button>
          </div>

          {/* Interactive Lumix Avatar */}
          <div className="my-1">
            <LumixAvatar
              energy={lumixState.energy}
              happiness={lumixState.happiness}
              level={lumixState.level}
              equippedItem={lumixState.equippedItem}
              onInteract={handlePetInteraction}
              size="md"
            />
          </div>

          {/* Status Bars (Energía y Ánimo) */}
          <div className="space-y-2 mt-2 pt-2 border-t border-slate-100">
            {/* Energía / Alimento */}
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-0.5">
                <span className="flex items-center gap-1 text-emerald-700">
                  <Zap className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" /> Energía & Autocuidado
                </span>
                <span className="font-mono text-emerald-800">{lumixState.energy}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${lumixState.energy}%` }}
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                />
              </div>
            </div>

            {/* Felicidad / Ánimo */}
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-0.5">
                <span className="flex items-center gap-1 text-rose-600">
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" /> Ánimo & Bienestar
                </span>
                <span className="font-mono text-rose-700">{lumixState.happiness}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${lumixState.happiness}%` }}
                  className="h-full bg-gradient-to-r from-rose-400 to-pink-500 rounded-full"
                />
              </div>
            </div>

            {/* XP progress */}
            <div className="pt-1">
              <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                <span>Experiencia Nivel {lumixState.level}</span>
                <span className="font-mono">
                  {lumixState.xp} / {lumixState.xpMax} XP
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${(lumixState.xp / lumixState.xpMax) * 100}%` }}
                  className="h-full bg-indigo-500 rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Daily Semáforo CTA Banner */}
        <div
          onClick={onOpenSemaforo}
          className={`p-3.5 rounded-3xl border transition-all cursor-pointer shadow-sm active:scale-[0.98] ${
            hasAnsweredSemaforoToday
              ? 'bg-emerald-50/80 border-emerald-200'
              : 'bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white border-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">
                {hasAnsweredSemaforoToday ? '✅' : '🚦'}
              </div>
              <div>
                <h5
                  className={`text-xs font-bold font-heading ${
                    hasAnsweredSemaforoToday ? 'text-emerald-900' : 'text-white'
                  }`}
                >
                  {hasAnsweredSemaforoToday
                    ? '¡Semáforo Diario Completado!'
                    : 'Check-in Emocional Diario'}
                </h5>
                <p
                  className={`text-[10px] ${
                    hasAnsweredSemaforoToday ? 'text-emerald-700' : 'text-indigo-100'
                  }`}
                >
                  {hasAnsweredSemaforoToday
                    ? 'Tu reporte fue registrado hoy · Puedes volver a editarlo'
                    : 'Solo 3 toques en menos de 45 seg (+25 XP y +15 Ánimo)'}
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2 py-1 rounded-xl ${
                hasAnsweredSemaforoToday
                  ? 'bg-white text-emerald-700 border border-emerald-200'
                  : 'bg-white/20 text-white backdrop-blur-md'
              }`}
            >
              {hasAnsweredSemaforoToday ? 'Ver' : 'Iniciar'}
            </span>
          </div>
        </div>

        {/* Secondary Quick Action Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Chatbot con Lumix */}
          <button
            onClick={onOpenChat}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-xs hover:border-indigo-200 transition-all text-left active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800">Hablar con Lumix</div>
              <div className="text-[10px] text-slate-500">Contención segura IA</div>
            </div>
          </button>

          {/* Tips y Pausas 4-7-8 */}
          <button
            onClick={onOpenTips}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-xs hover:border-teal-200 transition-all text-left active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800">Respiración 4-7-8</div>
              <div className="text-[10px] text-slate-500">Pausas activas</div>
            </div>
          </button>
        </div>

        {/* Mini-juegos con Lumix */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onOpenVuelo}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-xs hover:border-sky-200 transition-all text-left active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0 text-lg">🎈</div>
            <div>
              <div className="text-xs font-bold text-slate-800">Lumix Vuela</div>
              <div className="text-[10px] text-slate-500">Esquiva los lápices</div>
            </div>
          </button>
          <button
            onClick={onOpenMemorice}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-xs hover:border-amber-200 transition-all text-left active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-lg">🧠</div>
            <div>
              <div className="text-xs font-bold text-slate-800">Memorice</div>
              <div className="text-[10px] text-slate-500">Emociones en pares</div>
            </div>
          </button>
        </div>

        {/* Prominent Emergency Button: "🚨 Necesito hablar con alguien" */}
        <div className="pt-1">
          <button
            onClick={onOpenAlert}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-bold text-xs shadow-lg shadow-rose-200/80 transition-all active:scale-[0.98] flex items-center justify-center gap-2 border border-rose-500"
          >
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>🚨 Necesito hablar con alguien</span>
          </button>
          <p className="text-[10px] text-center text-slate-400 mt-1.5">
            Conexión directa y confidencial con la Dupla Psicosocial del Colegio Fénix
          </p>
        </div>
      </div>
    </div>
  );
};
