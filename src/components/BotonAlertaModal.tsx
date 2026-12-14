/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/BotonAlertaModal.tsx
 *
 * MÓDULO C: Botón de Alerta Socioemocional
 * - "Necesito hablar con alguien"
 * - Modal de confirmación y emisión de Ticket en < 2 segundos hacia la Dupla Psicosocial
 * - Disclaimer legal con teléfonos de emergencia de Chile (Salud Responde 600 360 7777, Línea Libre 1515)
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  AlertOctagon,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MessageSquare,
} from 'lucide-react';
import { mockService, LINEAS_EMERGENCIA_CHILE, AlertTicket } from '../services/mockService';

interface BotonAlertaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTicketEmitted?: (ticket: AlertTicket) => void;
}

export const BotonAlertaModal: React.FC<BotonAlertaModalProps> = ({
  isOpen,
  onClose,
  onTicketEmitted,
}) => {
  const [motivo, setMotivo] = useState('Necesito conversar con la Dupla Psicosocial');
  const [detalles, setDetalles] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketResult, setTicketResult] = useState<AlertTicket | null>(null);
  const [showHotlines, setShowHotlines] = useState(false);
  const [envioMs, setEnvioMs] = useState<number | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEmitAlert = async () => {
    setIsSubmitting(true);
    setErrorEnvio(null);
    const fullMotivo = detalles.trim() ? `${motivo} — "${detalles.trim()}"` : motivo;
    const inicio = performance.now();

    try {
      const ticket = await mockService.emitAlertTicket(fullMotivo, 'Alerta Socioemocional');
      setEnvioMs(Math.round(performance.now() - inicio));
      setTicketResult(ticket);
      onTicketEmitted?.(ticket);
    } catch (e) {
      setErrorEnvio(
        `No se pudo enviar la alerta (${e instanceof Error ? e.message : 'error de conexión'}). ` +
          'Intenta de nuevo o llama a Salud Responde 600 360 7777.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setTicketResult(null);
    setErrorEnvio(null);
    setDetalles('');
    setMotivo('Necesito conversar con la Dupla Psicosocial');
    setShowHotlines(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-rose-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-rose-100 bg-rose-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-md shadow-rose-200">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">
                Alerta Socioemocional
              </h3>
              <p className="text-[11px] text-rose-700 font-medium">Colegio Fénix · Convivencia Escolar</p>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {ticketResult ? (
            /* Confirmación de Envío Exitoso */
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-3 py-2"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Clock className="w-3 h-3" /> Enviado en {envioMs ?? '—'} ms (meta &lt; 2 s)
                </span>
                <h4 className="text-lg font-bold text-slate-800 font-heading mt-2">
                  ¡Tu solicitud fue enviada con éxito!
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mt-1">
                  La Dupla Psicosocial del Colegio Fénix recibió tu alerta (Folio:{' '}
                  <span className="font-mono font-bold text-indigo-700">{ticketResult.id}</span>).
                  Se coordinará una atención confidencial durante la jornada.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-700 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Estudiante:</span>
                  <span className="font-semibold">{ticketResult.estudianteNombre}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Curso:</span>
                  <span className="font-semibold">{ticketResult.curso}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Prioridad:</span>
                  <span className="font-semibold text-rose-600">{ticketResult.prioridad}</span>
                </div>
              </div>

              <button
                onClick={handleReset}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-all"
              >
                Entendido, volver a Lumix
              </button>
            </motion.div>
          ) : (
            /* Formulario de Emisión */
            <>
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80">
                <div className="flex items-start gap-2.5">
                  <HeartHandshake className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-bold text-rose-900">
                      No estás solo, estamos contigo
                    </h5>
                    <p className="text-[11px] text-rose-800 leading-relaxed mt-0.5">
                      Este botón conecta directamente con la Dupla Psicosocial del Colegio Fénix. Es seguro, confidencial y sin juicios.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ¿Qué motivo describe mejor cómo te sientes?
                </label>
                <div className="space-y-1.5">
                  {[
                    'Crisis de angustia o desborde emocional',
                    'Me siento solo / problemas con compañeros',
                    'Sobrecarga extrema por estudios y pruebas',
                    'Situación difícil o dolorosa en el hogar',
                    'Solo necesito hablar con un profesional',
                  ].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMotivo(option)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-medium border transition-all ${
                        motivo === option
                          ? 'border-rose-500 bg-rose-50 text-rose-900 font-bold'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detalle adicional (Opcional):
                </label>
                <textarea
                  value={detalles}
                  onChange={(e) => setDetalles(e.target.value)}
                  placeholder="Si deseas agregar algún detalle para el equipo psicosocial..."
                  rows={2}
                  maxLength={200}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50/50 resize-none"
                />
              </div>

              {errorEnvio && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs font-semibold">
                  {errorEnvio}
                </div>
              )}

              {/* Botón de Enviar Alerta */}
              <button
                onClick={handleEmitAlert}
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-bold text-xs shadow-lg shadow-rose-200 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span>Emitiendo alerta en tiempo real...</span>
                ) : (
                  <>
                    <AlertOctagon className="w-4 h-4" />
                    <span>Confirmar: "Necesito hablar con alguien"</span>
                  </>
                )}
              </button>

              {/* Toggle Disclaimer & Teléfonos de Emergencia Chile */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowHotlines(!showHotlines)}
                  className="flex items-center justify-between w-full text-[11px] font-bold text-slate-600 hover:text-slate-800"
                >
                  <span className="flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-rose-500" />
                    Líneas de ayuda gratuitas en Chile (24/7)
                  </span>
                  <span>{showHotlines ? 'Ocultar' : 'Ver números'}</span>
                </button>

                {showHotlines && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 space-y-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 text-[11px]"
                  >
                    {LINEAS_EMERGENCIA_CHILE.map((item) => (
                      <div key={item.numero} className="pb-1.5 border-b border-slate-200 last:border-none last:pb-0">
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span>{item.nombre}</span>
                          <span className="font-mono text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            {item.numero}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                          {item.descripcion}
                        </p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
