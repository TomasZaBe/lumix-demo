/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/MemoriceModal.tsx
 *
 * Mini-juego "Memorice de emociones": unir cada emoji con el nombre de su emoción.
 * Cada par encontrado muestra una frase breve sobre esa emoción (educación socioemocional).
 */

import React, { useEffect, useRef, useState } from 'react';
import { X, Gift } from 'lucide-react';
import { mockService, LumixState } from '../services/mockService';
import { CartaMemorice, EMOCIONES, barajarMemorice, emocionPorId, premiosRestantes } from '../games/juegos';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStateChange: (state: LumixState) => void;
}

export const MemoriceModal: React.FC<Props> = ({ isOpen, onClose, onStateChange }) => {
  const [cartas, setCartas] = useState<CartaMemorice[]>(barajarMemorice);
  const [abiertas, setAbiertas] = useState<string[]>([]); // claves de las cartas dadas vuelta (máx. 2)
  const [encontradas, setEncontradas] = useState<string[]>([]); // ids de emociones ya unidas
  const [intentos, setIntentos] = useState(0);
  const [ultimaFrase, setUltimaFrase] = useState<string | null>(null);
  const [premio, setPremio] = useState<string | null>(null);
  const [restantes, setRestantes] = useState(0);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  const nuevaPartida = () => {
    if (espera.current) clearTimeout(espera.current);
    setCartas(barajarMemorice());
    setAbiertas([]);
    setEncontradas([]);
    setIntentos(0);
    setUltimaFrase(null);
    setPremio(null);
    setRestantes(premiosRestantes(mockService.getLumixState().juegos, 'memorice'));
  };

  useEffect(() => {
    if (isOpen) nuevaPartida();
    return () => {
      if (espera.current) clearTimeout(espera.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const terminado = encontradas.length === EMOCIONES.length;

  const elegir = (carta: CartaMemorice) => {
    if (abiertas.length === 2 || abiertas.includes(carta.clave) || encontradas.includes(carta.emocionId)) return;
    const nuevas = [...abiertas, carta.clave];
    setAbiertas(nuevas);
    if (nuevas.length < 2) return;

    const [a, b] = nuevas.map((clave) => cartas.find((c) => c.clave === clave)!);
    const totalIntentos = intentos + 1;
    setIntentos(totalIntentos);
    if (a.emocionId === b.emocionId) {
      const unidas = [...encontradas, a.emocionId];
      setEncontradas(unidas);
      setAbiertas([]);
      const emocion = emocionPorId(a.emocionId);
      setUltimaFrase(`${emocion.emoji} ${emocion.nombre}: ${emocion.frase}`);
      if (unidas.length === EMOCIONES.length) {
        const res = mockService.registrarJuego('memorice', totalIntentos);
        onStateChange(res.state);
        setPremio(res.message);
        setRestantes(premiosRestantes(res.state.juegos, 'memorice'));
      }
    } else {
      espera.current = setTimeout(() => setAbiertas([]), 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[94vh]">
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-base">🧠</div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">Memorice de emociones</h3>
              <p className="text-[11px] text-slate-500">Une cada emoji con el nombre de su emoción</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto">
          <div className="flex justify-between text-[11px] font-bold text-slate-600">
            <span>
              Pares: {encontradas.length}/{EMOCIONES.length} · Intentos: {intentos}
            </span>
            <span className="flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 text-rose-500" />
              {restantes > 0 ? `Premios hoy: ${restantes}` : 'Premios de hoy listos'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {cartas.map((carta) => {
              const emocion = emocionPorId(carta.emocionId);
              const unida = encontradas.includes(carta.emocionId);
              const visible = unida || abiertas.includes(carta.clave);
              return (
                <button
                  key={carta.clave}
                  onClick={() => elegir(carta)}
                  aria-label={visible ? (carta.tipo === 'emoji' ? `Emoji de ${emocion.nombre}` : emocion.nombre) : 'Carta tapada'}
                  className={`aspect-[4/5] rounded-xl border-2 flex items-center justify-center px-0.5 transition-all active:scale-95 ${
                    unida
                      ? 'bg-emerald-50 border-emerald-500'
                      : visible
                        ? 'bg-white border-indigo-200'
                        : 'bg-indigo-500 border-indigo-600 hover:bg-indigo-600'
                  }`}
                >
                  {visible ? (
                    carta.tipo === 'emoji' ? (
                      <span className="text-3xl">{emocion.emoji}</span>
                    ) : (
                      <span className="text-[11px] font-extrabold text-slate-800">{emocion.nombre}</span>
                    )
                  ) : (
                    <span className="text-xl opacity-90">🦛</span>
                  )}
                </button>
              );
            })}
          </div>

          {ultimaFrase && !terminado && (
            <p className="text-xs text-indigo-900 bg-indigo-50 border border-indigo-100 rounded-xl p-2.5">{ultimaFrase}</p>
          )}

          {terminado && (
            <div className="text-center space-y-1.5 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
              <p className="text-sm font-black text-emerald-900">🎉 ¡Encontraste todas las emociones!</p>
              <p className="text-xs text-slate-600">
                Lo lograste en {intentos} intentos. Reconocer lo que sentimos es el primer paso para cuidarnos.
              </p>
              {premio && <p className="text-[11px] font-bold text-emerald-700">{premio}</p>}
              <button
                onClick={nuevaPartida}
                className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold"
              >
                Jugar de nuevo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
