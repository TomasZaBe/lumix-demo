/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/ComunicadosModal.tsx
 *
 * MÓDULO D: Mensajería y Comunicados Directos Unidireccionales
 * - Comunicación oficial UNIDIRECCIONAL (Colegio Fénix -> Estudiante/Apoderado)
 * - Protección contra ciberacoso y hostigamiento (sin salas de chat abiertas)
 * - Clasificación por tipo: Convivencia Escolar, Curso, General Institucional
 */

import React, { useEffect, useState } from 'react';
import { X, Bell, ShieldCheck, CheckCheck, Megaphone, Calendar } from 'lucide-react';
import { mockService, Comunicado } from '../services/mockService';

interface ComunicadosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRead?: () => void;
}

export const ComunicadosModal: React.FC<ComunicadosModalProps> = ({ isOpen, onClose, onRead }) => {
  const [comunicados, setComunicados] = useState<Comunicado[]>(mockService.getComunicados());
  const [selectedComunicado, setSelectedComunicado] = useState<Comunicado | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  // Al abrir, trae la bandeja actualizada (Supabase) o la de ejemplo (modo local)
  useEffect(() => {
    if (!isOpen) return;
    setErrorCarga(null);
    mockService
      .cargarComunicados()
      .then(setComunicados)
      .catch((e: Error) => setErrorCarga(e.message));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRead = (item: Comunicado) => {
    mockService.markComunicadoAsRead(item.id);
    setSelectedComunicado(item);
    setComunicados(mockService.getComunicados());
    onRead?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">
                Comunicados Oficiales
              </h3>
              <p className="text-[11px] text-slate-500">Colegio Fénix · Canal Unidireccional</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Security / Anti-bullying Badge */}
        <div className="bg-sky-50 border-b border-sky-100 px-4 py-2 text-[10px] text-sky-800 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span>Canal protegido: sólo emisiones institucionales autorizadas.</span>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-2.5">
          {selectedComunicado ? (
            /* Detalle de Comunicado */
            <div className="space-y-3">
              <button
                onClick={() => setSelectedComunicado(null)}
                className="text-xs font-semibold text-indigo-600 hover:underline mb-1"
              >
                ← Volver a la lista
              </button>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-indigo-600">{selectedComunicado.emisor}</span>
                  <span>{selectedComunicado.fecha}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 font-heading">
                  {selectedComunicado.titulo}
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedComunicado.mensaje}
                </p>
              </div>
            </div>
          ) : (
            /* Lista de Comunicados */
            <>
            {errorCarga && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2">
                No se pudo actualizar la bandeja: {errorCarga}
              </p>
            )}
            {comunicados.length === 0 && !errorCarga && (
              <p className="text-xs text-slate-400 text-center py-6">Aún no hay comunicados para tu curso.</p>
            )}
            {comunicados.map((item) => (
              <div
                key={item.id}
                onClick={() => handleRead(item)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
                  item.leido
                    ? 'border-slate-200 bg-white hover:bg-slate-50'
                    : 'border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span className="font-bold text-indigo-700 uppercase tracking-wider">
                    {item.cargo}
                  </span>
                  <span>{item.fecha}</span>
                </div>
                <h5 className="text-xs font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>{item.titulo}</span>
                  {!item.leido && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                  )}
                </h5>
                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                  {item.mensaje}
                </p>
              </div>
            ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
