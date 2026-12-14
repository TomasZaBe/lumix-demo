/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/SemaforoModal.tsx
 *
 * MÓDULO B: Semáforo Emocional Diario
 * - Flujo ultra rápido en 3 toques (< 45 segundos de SLA)
 * - Nivel (Verde, Amarillo, Rojo) + Rueda de sub-emociones escolares
 * - Recompensa de gamificación a Lumix (+15 Ánimo, +25 XP, +5 Monedas)
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, CheckCircle2, Smile, AlertTriangle, Frown, Sparkles, Clock, Heart } from 'lucide-react';
import { mockService, semaforoRespondidoHoy } from '../services/mockService';
import { supabaseHabilitado } from '../services/supabase';

interface SemaforoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

type NivelColor = 'verde' | 'amarillo' | 'rojo';

interface SubEmocion {
  id: string;
  nombre: string;
  categoria: 'estudios' | 'companeros' | 'familia' | 'personal';
  icono: string;
}

const SUB_EMOCIONES: Record<NivelColor, SubEmocion[]> = {
  verde: [
    { id: 'calmado_estudio', nombre: 'Al día con las pruebas', categoria: 'estudios', icono: '📚' },
    { id: 'feliz_amigos', nombre: 'Bien con mis compañeros', categoria: 'companeros', icono: '🤝' },
    { id: 'apoyo_familiar', nombre: 'Tranquilo en mi hogar', categoria: 'familia', icono: '🏡' },
    { id: 'motivado_general', nombre: 'Motivado y con energía', categoria: 'personal', icono: '⚡' },
  ],
  amarillo: [
    { id: 'estres_pruebas', nombre: 'Preocupado por notas', categoria: 'estudios', icono: '📝' },
    { id: 'incomodo_amigos', nombre: 'Diferencias con amigos', categoria: 'companeros', icono: '💬' },
    { id: 'cansancio_general', nombre: 'Cansado o dormí poco', categoria: 'personal', icono: '🥱' },
    { id: 'inquietud_hogar', nombre: 'Preocupación en casa', categoria: 'familia', icono: '🏠' },
  ],
  rojo: [
    { id: 'angustia_estudios', nombre: 'Muy colapsado con notas', categoria: 'estudios', icono: '📑' },
    { id: 'aislamiento_bullying', nombre: 'Me siento solo o excluido', categoria: 'companeros', icono: '🌧️' },
    { id: 'problema_familiar', nombre: 'Situación difícil familiar', categoria: 'familia', icono: '💔' },
    { id: 'tristeza_profunda', nombre: 'Muy triste o con rabia', categoria: 'personal', icono: '🥀' },
  ],
};

export const SemaforoModal: React.FC<SemaforoModalProps> = ({ isOpen, onClose, onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedNivel, setSelectedNivel] = useState<NivelColor | null>(null);
  const [selectedSubemocion, setSelectedSubemocion] = useState<SubEmocion | null>(null);
  const [nota, setNota] = useState('');
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rewardAnimation, setRewardAnimation] = useState(false);
  const [avisoEnvio, setAvisoEnvio] = useState<string | null>(null);
  // false cuando el estudiante solo está editando el check-in de hoy (sin nuevas recompensas)
  const [huboRecompensa, setHuboRecompensa] = useState(true);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && !rewardAnimation) {
      setSecondsElapsed(0);
      timer = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, rewardAnimation]);

  if (!isOpen) return null;

  const yaRespondioHoy = semaforoRespondidoHoy(mockService.getLumixState());

  const handleSelectNivel = (nivel: NivelColor) => {
    setSelectedNivel(nivel);
    setStep(2);
  };

  const handleSelectSubemocion = (sub: SubEmocion) => {
    setSelectedSubemocion(sub);
    setStep(3);
  };

  const handleFinish = async () => {
    if (!selectedNivel || !selectedSubemocion) return;
    setIsSubmitting(true);
    setHuboRecompensa(!yaRespondioHoy);
    const subemocion = `${selectedSubemocion.nombre} (${selectedSubemocion.categoria})`;

    // Recompensas y racha en el dispositivo; el registro del colegio va a Supabase
    mockService.registerSemaforo(selectedNivel, subemocion, nota.trim() || undefined);
    let aviso: string | null = null;
    try {
      await mockService.enviarCheckin(selectedNivel, subemocion);
    } catch (e) {
      aviso = `Tu check-in quedó en este dispositivo, pero no llegó al colegio (${
        e instanceof Error ? e.message : 'sin conexión'
      }).`;
    }
    setAvisoEnvio(aviso);

    setTimeout(() => {
      setIsSubmitting(false);
      setRewardAnimation(true);
      setTimeout(() => {
        setRewardAnimation(false);
        setAvisoEnvio(null);
        setStep(1);
        setSelectedNivel(null);
        setSelectedSubemocion(null);
        setNota('');
        onComplete();
        onClose();
      }, aviso ? 5000 : 2000);
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
              🚦
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">
                Semáforo Emocional
              </h3>
              <p className="text-[11px] text-slate-500">Colegio Fénix · Check-in diario</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* SLA Timer badge (< 45s) */}
            <div
              className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                secondsElapsed > 45 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>{secondsElapsed}s</span>
            </div>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto">
          {rewardAnimation ? (
            /* Gamification Reward Screen */
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-8 text-center flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl shadow-inner animate-bounce">
                🎉
              </div>
              <h4 className="text-xl font-bold text-slate-800 font-heading">
                {huboRecompensa ? '¡Check-in registrado!' : '¡Check-in actualizado!'}
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                {huboRecompensa
                  ? 'Lumix se siente muy acompañado y comprendido gracias a tu reporte diario.'
                  : 'Guardamos tu nuevo estado de hoy. Las recompensas se ganan una vez al día.'}
              </p>
              {avisoEnvio && (
                <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2 max-w-xs">
                  {avisoEnvio}
                </p>
              )}

              {huboRecompensa && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <span className="flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> +25 XP
                </span>
                <span className="flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-bold">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> +15 Ánimo
                </span>
                <span className="flex items-center gap-1 px-3 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-full text-xs font-bold">
                  🪙 +5 Monedas
                </span>
              </div>
              )}
            </motion.div>
          ) : (
            <>
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-xs font-semibold text-slate-500">
                  Paso {step} de 3
                </span>
                <div className="flex gap-1.5">
                  <div className={`w-6 h-1.5 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                  <div className={`w-6 h-1.5 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                  <div className={`w-6 h-1.5 rounded-full ${step >= 3 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                </div>
              </div>

              {/* STEP 1: Selección de Color */}
              {step === 1 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-medium mb-1">
                    ¿Cómo sientes tu ánimo escolar en este momento?
                  </p>

                  {/* Verde */}
                  <button
                    onClick={() => handleSelectNivel('verde')}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-slate-800 transition-all active:scale-[0.98] group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-200">
                        <Smile className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-emerald-900 font-heading">
                          Verde · Tranquilo y Feliz
                        </div>
                        <div className="text-[11px] text-emerald-700">
                          Me siento motivado, en calma o con energía positiva.
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Amarillo */}
                  <button
                    onClick={() => handleSelectNivel('amarillo')}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/70 hover:bg-amber-100/70 text-slate-800 transition-all active:scale-[0.98] group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-200">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-amber-900 font-heading">
                          Amarillo · Cansado o Inquieto
                        </div>
                        <div className="text-[11px] text-amber-700">
                          Siento algo de estrés por pruebas o poca energía.
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Rojo */}
                  <button
                    onClick={() => handleSelectNivel('rojo')}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border-2 border-rose-200 bg-rose-50/70 hover:bg-rose-100/70 text-slate-800 transition-all active:scale-[0.98] group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-md shadow-rose-200">
                        <Frown className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-rose-900 font-heading">
                          Rojo · Triste, Enojado o Abrumado
                        </div>
                        <div className="text-[11px] text-rose-700">
                          Es un día difícil o siento mucha presión encima.
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              )}

              {/* STEP 2: Rueda de Sub-emociones */}
              {step === 2 && selectedNivel && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-600 font-medium">
                      ¿Qué situación escolar describe mejor este sentimiento?
                    </p>
                    <button
                      onClick={() => setStep(1)}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      Cambiar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {SUB_EMOCIONES[selectedNivel].map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => handleSelectSubemocion(sub)}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all active:scale-[0.99] ${
                          selectedSubemocion?.id === sub.id
                            ? 'border-indigo-500 bg-indigo-50/80'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-2xl">{sub.icono}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800">{sub.nombre}</p>
                          <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wide">
                            {sub.categoria === 'estudios'
                              ? 'Evaluaciones y Estudios'
                              : sub.categoria === 'companeros'
                              ? 'Compañeros y Clima'
                              : sub.categoria === 'familia'
                              ? 'Entorno Familiar'
                              : 'Ánimo General'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: Confirmación y Nota Opcional */}
              {step === 3 && selectedNivel && selectedSubemocion && (
                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{selectedSubemocion.icono}</span>
                      <div>
                        <span
                          className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            selectedNivel === 'verde'
                              ? 'bg-emerald-100 text-emerald-800'
                              : selectedNivel === 'amarillo'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          Nivel {selectedNivel}
                        </span>
                        <p className="text-xs font-bold text-slate-800 mt-0.5">
                          {selectedSubemocion.nombre}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setStep(2)}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Editar
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nota o comentario para ti (Opcional):
                    </label>
                    {supabaseHabilitado && (
                      <p className="text-[10px] text-slate-500 mb-1">
                        Tu color y situación los ve solo Convivencia Escolar. Esta nota queda solo en tu dispositivo.
                      </p>
                    )}
                    <textarea
                      value={nota}
                      onChange={(e) => setNota(e.target.value)}
                      placeholder="Ej: Mañana tengo prueba de matemáticas y estudié..."
                      maxLength={140}
                      rows={2}
                      className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none bg-slate-50/50"
                    />
                    <div className="text-right text-[10px] text-slate-400">
                      {nota.length}/140 caracteres
                    </div>
                  </div>

                  {selectedNivel === 'rojo' && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 leading-relaxed">
                      💙 <strong>Importante:</strong> Si necesitas conversar con alguien hoy mismo, recuerda que la Dupla Psicosocial del Colegio Fénix está disponible en el botón de alerta.
                    </div>
                  )}

                  <button
                    onClick={handleFinish}
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <span>Registrando...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{yaRespondioHoy ? 'Actualizar Check-in de hoy' : 'Confirmar Check-in (+25 XP)'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
