/**
 * [FRONT-END MÓVIL SIMULATOR]
 * Ruta: src/components/MobileFrame.tsx
 *
 * Contenedor simulador móvil para React Native / Expo:
 * - Mockup con barra de estado nativa (batería, hora, señal)
 * - Notch de pantalla y Home Indicator inferior
 * - Optimizado para smartphones de entrada (Android 8.0+ / iOS)
 */

import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  isSimulatorMode: boolean;
  onToggleSimulator: () => void;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({
  children,
  isSimulatorMode,
  onToggleSimulator,
}) => {
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (!isSimulatorMode) {
    return <div className="w-full h-full max-w-md mx-auto">{children}</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-4 w-full">
      {/* Device Body */}
      <div className="relative w-full max-w-[390px] h-[810px] bg-slate-900 rounded-[48px] p-3 shadow-2xl border-4 border-slate-700/80 ring-1 ring-slate-900/50 flex flex-col overflow-hidden">
        {/* Dynamic Island / Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-full z-40 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-800 mr-2" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
        </div>

        {/* Screen Bezel */}
        <div className="relative w-full h-full bg-white rounded-[38px] overflow-hidden flex flex-col">
          {/* Native Mobile Status Bar */}
          <div className="h-10 px-6 pt-2 bg-transparent flex items-center justify-between text-slate-800 text-xs font-semibold select-none z-30 shrink-0">
            <span className="text-[11px] font-bold tracking-tight">{currentTime}</span>
            <div className="flex items-center gap-1.5 text-slate-700">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4 fill-slate-700" />
            </div>
          </div>

          {/* App Content */}
          <div className="flex-1 overflow-hidden flex flex-col">{children}</div>

          {/* iOS / Android Home Indicator */}
          <div className="h-5 bg-white/90 backdrop-blur-xs flex items-center justify-center shrink-0">
            <div className="w-32 h-1 bg-slate-400 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
