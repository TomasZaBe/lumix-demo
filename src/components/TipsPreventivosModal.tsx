/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/TipsPreventivosModal.tsx
 *
 * MÓDULO: Tips Preventivos y Pausas Activas
 * - Guía animada del Método de respiración 4-7-8
 * - Temporizador escolar Pomodoro (25 min estudio / 5 min pausa activa)
 * - Consejos de autocuidado y manejo de ansiedad escolar
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Wind, Timer, Sparkles, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { mockService } from '../services/mockService';

interface TipsPreventivosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteExercise?: () => void;
}

export const TipsPreventivosModal: React.FC<TipsPreventivosModalProps> = ({
  isOpen,
  onClose,
  onCompleteExercise,
}) => {
  const [activeTab, setActiveTab] = useState<'478' | 'pomodoro' | 'tips'>('478');

  // 4-7-8 Breathing State
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhala' | 'Sostén' | 'Exhala'>('Inhala');
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);

  // Pomodoro State
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);
  const [isPomodoroBreak, setIsPomodoroBreak] = useState(false);

  // 4-7-8 Loop Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBreathingActive) {
      timer = setInterval(() => {
        setBreathSeconds((prev) => {
          if (prev <= 1) {
            if (breathPhase === 'Inhala') {
              setBreathPhase('Sostén');
              return 7;
            } else if (breathPhase === 'Sostén') {
              setBreathPhase('Exhala');
              return 8;
            } else {
              setBreathPhase('Inhala');
              setBreathCycles((c) => c + 1);
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isBreathingActive, breathPhase]);

  // Pomodoro Timer
  useEffect(() => {
    let pTimer: NodeJS.Timeout;
    if (isPomodoroRunning && pomodoroSeconds > 0) {
      pTimer = setInterval(() => {
        setPomodoroSeconds((s) => s - 1);
      }, 1000);
    } else if (pomodoroSeconds === 0) {
      setIsPomodoroBreak((b) => !b);
      setPomodoroSeconds(isPomodoroBreak ? 25 * 60 : 5 * 60);
    }
    return () => clearInterval(pTimer);
  }, [isPomodoroRunning, pomodoroSeconds, isPomodoroBreak]);

  if (!isOpen) return null;

  const handleFinishBreathing = () => {
    setIsBreathingActive(false);
    mockService.interactWithLumix('breathe');
    onCompleteExercise?.();
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
              <Wind className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">
                Pausas y Tips Preventivos
              </h3>
              <p className="text-[11px] text-slate-500">Manejo de estrés escolar con Lumix</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex p-1.5 bg-slate-100/80 m-4 rounded-xl gap-1">
          <button
            onClick={() => setActiveTab('478')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === '478' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Respiración 4-7-8
          </button>
          <button
            onClick={() => setActiveTab('pomodoro')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'pomodoro' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pomodoro Fénix
          </button>
          <button
            onClick={() => setActiveTab('tips')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'tips' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consejos
          </button>
        </div>

        {/* Body content */}
        <div className="p-4 overflow-y-auto">
          {/* TAB 1: 4-7-8 Breathing Guide */}
          {activeTab === '478' && (
            <div className="flex flex-col items-center text-center space-y-4">
              <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                El <strong>método 4-7-8</strong> reduce el ritmo cardíaco y ayuda a calmar la mente antes de una prueba o presentación.
              </p>

              {/* Animated breathing circle */}
              <div className="relative w-44 h-44 flex items-center justify-center my-2">
                <motion.div
                  animate={{
                    scale:
                      !isBreathingActive
                        ? 1
                        : breathPhase === 'Inhala'
                        ? 1.45
                        : breathPhase === 'Sostén'
                        ? 1.45
                        : 0.9,
                    backgroundColor:
                      breathPhase === 'Inhala'
                        ? '#A7F3D0'
                        : breathPhase === 'Sostén'
                        ? '#BAE6FD'
                        : '#DDD6FE',
                  }}
                  transition={{
                    duration:
                      breathPhase === 'Inhala'
                        ? 4
                        : breathPhase === 'Sostén'
                        ? 0.4
                        : 8,
                    ease: 'easeInOut',
                  }}
                  className="w-28 h-28 rounded-full flex items-center justify-center shadow-lg border-4 border-white"
                >
                  <div className="text-center">
                    <span className="block text-sm font-bold text-slate-800 font-heading">
                      {isBreathingActive ? breathPhase : 'Listo'}
                    </span>
                    <span className="text-2xl font-black text-indigo-900">
                      {isBreathingActive ? breathSeconds : '4-7-8'}
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Instructions */}
              <div className="text-xs text-slate-500 font-medium">
                {isBreathingActive ? (
                  <span>
                    Ciclo #{breathCycles + 1} · {breathPhase === 'Inhala' ? 'Inhala por la nariz suavemente (4s)' : breathPhase === 'Sostén' ? 'Retén el aire con serenidad (7s)' : 'Exhala por la boca lentamente (8s)'}
                  </span>
                ) : (
                  <span>Presiona comenzar para sincronizar tu respiración</span>
                )}
              </div>

              <div className="w-full flex gap-2">
                {!isBreathingActive ? (
                  <button
                    onClick={() => {
                      setIsBreathingActive(true);
                      setBreathPhase('Inhala');
                      setBreathSeconds(4);
                    }}
                    className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-200 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-4 h-4" /> Iniciar Respiración 4-7-8
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setIsBreathingActive(false)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                    >
                      Pausar
                    </button>
                    <button
                      onClick={handleFinishBreathing}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-200 flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Listo (+20 Ánimo)
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Pomodoro Fénix */}
          {activeTab === 'pomodoro' && (
            <div className="flex flex-col items-center text-center space-y-4">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  isPomodoroBreak ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                {isPomodoroBreak ? '🌿 Pausa Activa de Descanso' : '📖 Bloque de Estudio Concentrado'}
              </span>

              <div className="text-4xl font-black font-mono text-slate-800 tracking-wider py-4">
                {formatTime(pomodoroSeconds)}
              </div>

              <p className="text-xs text-slate-500 max-w-xs">
                Estudia 25 minutos sin mirar el celular ni redes sociales, luego descansa 5 minutos mirando hacia la ventana o estirándote.
              </p>

              <div className="flex items-center gap-2 w-full">
                <button
                  onClick={() => setIsPomodoroRunning(!isPomodoroRunning)}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 flex items-center justify-center gap-1.5"
                >
                  {isPomodoroRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPomodoroRunning ? 'Pausar' : 'Iniciar'}
                </button>
                <button
                  onClick={() => {
                    setIsPomodoroRunning(false);
                    setPomodoroSeconds(25 * 60);
                    setIsPomodoroBreak(false);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
                  title="Reiniciar"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Tips Preventivos */}
          {activeTab === 'tips' && (
            <div className="space-y-2.5 text-left">
              {[
                {
                  titulo: '💧 La regla del agua y oxígeno',
                  desc: 'Cuando sientas angustia o bloqueo en clases, toma dos sorbos de agua fría y respira hondo. El cerebro necesita hidratación para regular el cortisol.',
                },
                {
                  titulo: '✍️ Desahogo en papel',
                  desc: 'Escribe todo lo que te preocupa en una hoja durante 2 minutos. Ver tus pensamientos afuera reduce la sensación de caos interno.',
                },
                {
                  titulo: '👥 La técnica 5-4-3-2-1 para aterrizar',
                  desc: 'Nombra 5 cosas que ves, 4 que puedes tocar, 3 que escuchas, 2 que hueles y 1 que saboreas. Te devuelve al momento presente de inmediato.',
                },
                {
                  titulo: '🛌 Higiene del sueño escolar',
                  desc: 'Intenta dejar pantallas 30 minutos antes de dormir. Dormir menos de 7 horas aumenta la irritabilidad y la tristeza escolar al día siguiente.',
                },
              ].map((tip, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <h5 className="text-xs font-bold text-slate-800">{tip.titulo}</h5>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{tip.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
