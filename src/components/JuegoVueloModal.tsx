/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/JuegoVueloModal.tsx
 *
 * Mini-juego "Lumix Vuela": cada toque (o la barra espaciadora) impulsa a Lumix hacia arriba;
 * hay que pasar entre los lápices sin chocar. La física está en games/juegos.ts.
 */

import React, { memo, useEffect, useRef, useState } from 'react';
import { X, Trophy, Gift } from 'lucide-react';
import { mockService, LumixState } from '../services/mockService';
import { MUNDO, EstadoVuelo, crearVuelo, aletear, avanzarVuelo, FRASES_VUELO, premiosRestantes } from '../games/juegos';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStateChange: (state: LumixState) => void;
}

// Lumix en versión pequeña (mismo dibujo que la mascota, sin accesorios)
const LumixVolador = memo(function LumixVolador({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="40 50 160 180" aria-hidden>
      <ellipse cx="72" cy="74" rx="14" ry="16" fill="#6366F1" />
      <ellipse cx="168" cy="74" rx="14" ry="16" fill="#6366F1" />
      <path d="M65 110 C65 65, 175 65, 175 110 C175 140, 65 140, 65 110 Z" fill="#6366F1" />
      <path d="M58 130 C45 180, 50 220, 85 225 C110 228, 130 228, 155 225 C190 220, 195 180, 182 130 Z" fill="#4F46E5" />
      <ellipse cx="120" cy="185" rx="42" ry="32" fill="#C7D2FE" />
      <ellipse cx="120" cy="142" rx="60" ry="36" fill="#A5B4FC" />
      <circle cx="102" cy="132" r="6" fill="#3730A3" />
      <circle cx="138" cy="132" r="6" fill="#3730A3" />
      <ellipse cx="95" cy="95" rx="9" ry="10" fill="#1E1B4B" />
      <ellipse cx="145" cy="95" rx="9" ry="10" fill="#1E1B4B" />
      <circle cx="98" cy="91" r="3.5" fill="#FFFFFF" />
      <circle cx="148" cy="91" r="3.5" fill="#FFFFFF" />
      <ellipse cx="76" cy="116" rx="9" ry="6" fill="#F472B6" opacity={0.7} />
      <ellipse cx="164" cy="116" rx="9" ry="6" fill="#F472B6" opacity={0.7} />
    </svg>
  );
});

// Lápiz en coordenadas del mundo: cuerpo amarillo con franja, punta de madera y grafito
function Lapiz({ x, y, alto, haciaAbajo }: { x: number; y: number; alto: number; haciaAbajo: boolean }) {
  const w = MUNDO.anchoLapiz;
  const punta = 26;
  const cuerpo = Math.max(0, alto - punta);
  // Se dibuja apuntando hacia arriba y se voltea si va colgando desde el techo
  return (
    <g transform={haciaAbajo ? `translate(${x} ${y + alto}) scale(1 -1)` : `translate(${x} ${y})`}>
      <polygon points={`0,${punta} ${w / 2},0 ${w},${punta}`} fill="#F5D0A9" />
      <polygon points={`${w * 0.33},${punta * 0.34} ${w / 2},0 ${w * 0.67},${punta * 0.34}`} fill="#334155" />
      <rect x={0} y={punta} width={w} height={cuerpo} fill="#FACC15" stroke="#CA8A04" strokeWidth={2} />
      <rect x={w / 3} y={punta} width={w / 3} height={cuerpo} fill="#FDE047" />
    </g>
  );
}

export const JuegoVueloModal: React.FC<Props> = ({ isOpen, onClose, onStateChange }) => {
  const [juego, setJuego] = useState<EstadoVuelo>(crearVuelo);
  const estado = useRef<EstadoVuelo>(juego);
  const [resultado, setResultado] = useState<{ mensaje: string; record: boolean; frase: string } | null>(null);
  const [restantes, setRestantes] = useState(0);

  const reiniciar = () => {
    estado.current = crearVuelo();
    setJuego(estado.current);
    setResultado(null);
    setRestantes(premiosRestantes(mockService.getLumixState().juegos, 'vuelo'));
  };

  useEffect(() => {
    if (isOpen) reiniciar();
  }, [isOpen]);

  // Ciclo del juego: un paso de física por cuadro mientras la ventana está abierta
  useEffect(() => {
    if (!isOpen) return;
    let cuadro = 0;
    let anterior = 0;
    const paso = (t: number) => {
      const dt = anterior ? (t - anterior) / 1000 : 0;
      anterior = t;
      const previo = estado.current;
      const siguiente = avanzarVuelo(previo, dt);
      estado.current = siguiente;
      if (siguiente !== previo) setJuego(siguiente);
      if (previo.fase === 'jugando' && siguiente.fase === 'fin') {
        const res = mockService.registrarJuego('vuelo', siguiente.puntaje);
        onStateChange(res.state);
        setRestantes(premiosRestantes(res.state.juegos, 'vuelo'));
        setResultado({ mensaje: res.message, record: res.record, frase: FRASES_VUELO[Math.floor(Math.random() * FRASES_VUELO.length)] });
      }
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [isOpen, onStateChange]);

  const tocar = () => {
    estado.current = aletear(estado.current);
    setJuego(estado.current);
  };

  // En el computador también se juega con la barra espaciadora
  useEffect(() => {
    if (!isOpen) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        tocar();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [isOpen]);

  if (!isOpen) return null;

  const tamLumix = MUNDO.lumixRadio * 3;
  const giro = Math.max(-25, Math.min(70, juego.vy / 9));
  const record = mockService.getLumixState().juegos?.recordVuelo ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[94vh]">
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-base">🎈</div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">Lumix Vuela</h3>
              <p className="text-[11px] text-slate-500">Toca (o usa la barra espaciadora) y pasa entre los lápices</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-2 pb-4 space-y-2 overflow-y-auto">
          <div className="flex justify-between text-[11px] font-bold text-slate-600">
            <span className="flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" /> Récord: {record}
            </span>
            <span className="flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 text-rose-500" />
              {restantes > 0 ? `Premios hoy: ${restantes}` : 'Premios de hoy listos'}
            </span>
          </div>

          <div
            role="button"
            aria-label="Hacer volar a Lumix"
            onPointerDown={(e) => {
              e.preventDefault();
              tocar();
            }}
            className="relative w-full rounded-2xl overflow-hidden select-none touch-none cursor-pointer bg-sky-200"
            style={{ aspectRatio: `${MUNDO.ancho} / ${MUNDO.alto}` }}
          >
            <svg viewBox={`0 0 ${MUNDO.ancho} ${MUNDO.alto}`} className="absolute inset-0 w-full h-full">
              <text x={30} y={80} fontSize={30} opacity={0.9}>☁️</text>
              <text x={190} y={135} fontSize={24} opacity={0.9}>☁️</text>
              <text x={110} y={270} fontSize={20} opacity={0.9}>☁️</text>

              {juego.lapices.map((l) => (
                <g key={l.id}>
                  <Lapiz x={l.x} y={0} alto={l.huecoY} haciaAbajo />
                  <Lapiz x={l.x} y={l.huecoY + MUNDO.hueco} alto={MUNDO.suelo - l.huecoY - MUNDO.hueco} haciaAbajo={false} />
                </g>
              ))}

              <rect x={0} y={MUNDO.suelo} width={MUNDO.ancho} height={MUNDO.alto - MUNDO.suelo} fill="#4ADE80" />
              <rect x={0} y={MUNDO.suelo} width={MUNDO.ancho} height={4} fill="#16A34A" />

              <g transform={`translate(${MUNDO.lumixX} ${juego.y}) rotate(${juego.fase === 'listo' ? 0 : giro})`}>
                <g transform={`translate(${-tamLumix / 2} ${-tamLumix / 2})`}>
                  <LumixVolador size={tamLumix} />
                </g>
              </g>

              {juego.fase !== 'listo' && (
                <text
                  x={MUNDO.ancho / 2}
                  y={56}
                  textAnchor="middle"
                  fontSize={40}
                  fontWeight={900}
                  fill="#FFFFFF"
                  stroke="rgba(30,27,75,0.35)"
                  strokeWidth={2}
                >
                  {juego.puntaje}
                </text>
              )}
            </svg>

            {juego.fase === 'listo' && (
              <div className="absolute left-1/2 top-[62%] -translate-x-1/2 bg-white/90 rounded-2xl px-4 py-2.5 text-center pointer-events-none">
                <p className="text-sm font-extrabold text-indigo-700">Toca la pantalla para volar</p>
                <p className="text-[11px] text-slate-600">Cada lápiz que pasas suma 1 punto</p>
              </div>
            )}

            {juego.fase === 'fin' && resultado && (
              <div
                className="absolute inset-x-5 top-[22%] bg-white rounded-2xl p-4 text-center space-y-1.5 border border-indigo-100 shadow-lg"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <p className="text-base font-black text-indigo-700">{resultado.record ? '🏆 ¡Nuevo récord!' : '¡Buen vuelo!'}</p>
                <p className="text-2xl font-black text-slate-800">
                  {juego.puntaje} {juego.puntaje === 1 ? 'lápiz' : 'lápices'}
                </p>
                <p className="text-xs text-slate-600">{resultado.frase}</p>
                <p className="text-[11px] font-bold text-emerald-700">{resultado.mensaje}</p>
                <button
                  onClick={reiniciar}
                  className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold"
                >
                  Jugar de nuevo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
