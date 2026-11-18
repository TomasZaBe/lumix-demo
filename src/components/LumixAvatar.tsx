/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/LumixAvatar.tsx
 *
 * Componente visual e interactivo de "Lumix el Hipopótamo":
 * - Renderizado vectorial SVG de alto rendimiento optimizado para smartphones gama de entrada (Android 8.0+)
 * - Reacciones visuales a estados de ánimo (Feliz, Tranquilo, Cansado, Alerta, Durmiendo)
 * - Soporte para accesorios equipables (Bufanda Fénix, Birrete, Lentes, Capa, Aureola)
 * - Micro-animaciones interactivas (parpadeo, respiración, toques)
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Apple, Droplet, Wind } from 'lucide-react';

interface LumixAvatarProps {
  energy: number; // 0 - 100
  happiness: number; // 0 - 100
  level: number;
  equippedItem: string | null;
  onInteract?: (action: 'feed' | 'pet' | 'hydrate' | 'breathe') => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LumixAvatar: React.FC<LumixAvatarProps> = ({
  energy,
  happiness,
  level,
  equippedItem,
  onInteract,
  interactive = true,
  size = 'lg',
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [floatingReaction, setFloatingReaction] = useState<string | null>(null);
  const [isDancing, setIsDancing] = useState(false);

  // Natural blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 180);
    }, 3800 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Determine emotional state from metrics
  const isSleeping = energy <= 20;
  const isSadOrTired = happiness < 40 || energy < 35;
  const isExcited = happiness >= 80 && energy >= 70;

  const triggerReaction = (type: 'heart' | 'sparkle' | 'food' | 'water' | 'breath') => {
    setFloatingReaction(type);
    setIsDancing(true);
    setTimeout(() => setFloatingReaction(null), 1200);
    setTimeout(() => setIsDancing(false), 600);
  };

  const handleAction = (action: 'feed' | 'pet' | 'hydrate' | 'breathe') => {
    if (!interactive) return;
    if (action === 'feed') triggerReaction('food');
    if (action === 'pet') triggerReaction('heart');
    if (action === 'hydrate') triggerReaction('water');
    if (action === 'breathe') triggerReaction('breath');
    onInteract?.(action);
  };

  // Dimension mapping
  const dimensions = {
    sm: { width: 140, height: 140 },
    md: { width: 220, height: 220 },
    lg: { width: 280, height: 280 },
  }[size];

  return (
    <div className="flex flex-col items-center select-none">
      {/* Visual Avatar Canvas */}
      <div className="relative flex items-center justify-center cursor-pointer" onClick={() => handleAction('pet')}>
        {/* Ambient Mood Aura Glow */}
        <div
          className={`absolute inset-0 rounded-full blur-2xl opacity-40 transition-all duration-700 ${
            isSleeping
              ? 'bg-indigo-300'
              : isSadOrTired
              ? 'bg-amber-300'
              : isExcited
              ? 'bg-emerald-300'
              : 'bg-sky-300'
          }`}
        />

        {/* Floating floating emoji/icon feedback */}
        <AnimatePresence>
          {floatingReaction && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.5 }}
              animate={{ opacity: 1, y: -40, scale: 1.2 }}
              exit={{ opacity: 0, y: -70, scale: 0.8 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="absolute z-30 pointer-events-none flex items-center gap-1 font-bold px-3 py-1 bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-sky-100 text-sky-600 text-xs"
            >
              {floatingReaction === 'heart' && <span className="flex items-center gap-1 text-rose-500"><Heart className="w-4 h-4 fill-rose-500" /> ¡Cariño!</span>}
              {floatingReaction === 'food' && <span className="flex items-center gap-1 text-emerald-600"><Apple className="w-4 h-4" /> ¡Ñam ñam!</span>}
              {floatingReaction === 'water' && <span className="flex items-center gap-1 text-sky-600"><Droplet className="w-4 h-4 fill-sky-400" /> ¡Hidratado!</span>}
              {floatingReaction === 'breath' && <span className="flex items-center gap-1 text-teal-600"><Wind className="w-4 h-4" /> ¡Paz 4-7-8!</span>}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lumix SVG Illustration */}
        <motion.div
          animate={
            isDancing
              ? { scale: [1, 1.08, 0.98, 1.05, 1], rotate: [0, -4, 4, -2, 0] }
              : isSleeping
              ? { scale: [1, 0.98, 1], y: [0, 3, 0] }
              : { y: [0, -5, 0] }
          }
          transition={{
            duration: isDancing ? 0.6 : isSleeping ? 3.5 : 2.8,
            repeat: isDancing ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className="relative z-10"
        >
          <svg
            width={dimensions.width}
            height={dimensions.height}
            viewBox="0 0 240 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="filter drop-shadow-md"
          >
            <defs>
              {/* Soft Hippo Gradient (Friendly Periwinkle Cyan) */}
              <linearGradient id="hippoSkin" x1="120" y1="20" x2="120" y2="220" gradientUnits="userSpaceOnUse">
                <stop stopColor="#818CF8" />
                <stop offset="0.5" stopColor="#6366F1" />
                <stop offset="1" stopColor="#4F46E5" />
              </linearGradient>

              {/* Lighter Snout Gradient */}
              <linearGradient id="snoutGradient" x1="120" y1="120" x2="120" y2="200" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A5B4FC" />
                <stop offset="1" stopColor="#818CF8" />
              </linearGradient>

              {/* Tummy Gradient */}
              <linearGradient id="tummyGradient" x1="120" y1="170" x2="120" y2="225" gradientUnits="userSpaceOnUse">
                <stop stopColor="#C7D2FE" />
                <stop offset="1" stopColor="#A5B4FC" />
              </linearGradient>

              {/* Shadow filter */}
              <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.15" />
              </filter>
            </defs>

            {/* --- ACCESORIO: AUREOLA ZEN --- */}
            {equippedItem === 'aureola_zen' && (
              <g className="animate-pulse">
                <ellipse cx="120" cy="38" rx="50" ry="12" fill="none" stroke="#FDE047" strokeWidth="6" opacity="0.9" />
                <ellipse cx="120" cy="38" rx="50" ry="12" fill="none" stroke="#FEF08A" strokeWidth="2" />
                <circle cx="75" cy="36" r="3" fill="#FFFBEB" />
                <circle cx="165" cy="38" r="2.5" fill="#FFFBEB" />
              </g>
            )}

            {/* --- ACCESORIO: CAPA DE HÉROE (FONDO) --- */}
            {equippedItem === 'capa_heroe' && (
              <path
                d="M60 145 C30 190, 45 235, 65 230 C90 225, 150 225, 175 230 C195 235, 210 190, 180 145 Z"
                fill="#EF4444"
                stroke="#B91C1C"
                strokeWidth="2"
              />
            )}

            {/* --- OREJAS TIERNAS --- */}
            {/* Oreja Izquierda */}
            <g transform="translate(62, 58) rotate(-22)">
              <ellipse cx="14" cy="18" rx="14" ry="16" fill="url(#hippoSkin)" />
              <ellipse cx="14" cy="19" rx="8" ry="10" fill="#F472B6" opacity="0.85" />
            </g>
            {/* Oreja Derecha */}
            <g transform="translate(148, 52) rotate(22)">
              <ellipse cx="14" cy="18" rx="14" ry="16" fill="url(#hippoSkin)" />
              <ellipse cx="14" cy="19" rx="8" ry="10" fill="#F472B6" opacity="0.85" />
            </g>

            {/* --- CUERPO PRINCIPAL / CABEZA DE LUMIX --- */}
            {/* Cabeza Superior */}
            <path
              d="M65 110 C65 65, 175 65, 175 110 C175 140, 65 140, 65 110 Z"
              fill="url(#hippoSkin)"
            />

            {/* Cuerpo / Tronco */}
            <path
              d="M58 130 C45 180, 50 220, 85 225 C110 228, 130 228, 155 225 C190 220, 195 180, 182 130 Z"
              fill="url(#hippoSkin)"
            />

            {/* Pancita Clara */}
            <ellipse cx="120" cy="185" rx="42" ry="32" fill="url(#tummyGradient)" />

            {/* Patitas Delanteras Abrazables */}
            <circle cx="70" cy="195" r="16" fill="#4F46E5" />
            <circle cx="170" cy="195" r="16" fill="#4F46E5" />

            {/* --- HOCICO ANCHO Y CARIÑOSO DE HIPOPÓTAMO --- */}
            <ellipse cx="120" cy="142" rx="60" ry="36" fill="url(#snoutGradient)" />

            {/* Fosas nasales tiernas */}
            <circle cx="102" cy="132" r="6.5" fill="#3730A3" opacity="0.8" />
            <circle cx="138" cy="132" r="6.5" fill="#3730A3" opacity="0.8" />
            <circle cx="104" cy="130" r="1.8" fill="#C7D2FE" />
            <circle cx="140" cy="130" r="1.8" fill="#C7D2FE" />

            {/* Dientes caninos redondeados amigables (característicos de hippo caricaturesco) */}
            <path d="M96 156 Q100 168 104 156 Z" fill="#FFFFFF" />
            <path d="M136 156 Q140 168 144 156 Z" fill="#FFFFFF" />

            {/* Sonrisa / Expresión de la Boca */}
            {isSleeping ? (
              <path d="M110 156 Q120 159 130 156" stroke="#312E81" strokeWidth="3" strokeLinecap="round" fill="none" />
            ) : isSadOrTired ? (
              <path d="M110 158 Q120 152 130 158" stroke="#312E81" strokeWidth="3" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M106 153 Q120 166 134 153" stroke="#312E81" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            )}

            {/* --- OJOS EXPRESIVOS DE LUMIX --- */}
            {isSleeping ? (
              // Durmiendo / Descansando
              <g stroke="#312E81" strokeWidth="3.5" strokeLinecap="round" fill="none">
                <path d="M86 96 Q96 104 104 96" />
                <path d="M136 96 Q144 104 154 96" />
                {/* Zzz floating */}
                <text x="170" y="70" fill="#818CF8" fontSize="16" fontWeight="bold">Z</text>
                <text x="182" y="55" fill="#6366F1" fontSize="12" fontWeight="bold">z</text>
              </g>
            ) : isBlinking ? (
              // Parpadeo natural
              <g stroke="#312E81" strokeWidth="3.5" strokeLinecap="round">
                <line x1="86" y1="96" x2="104" y2="96" />
                <line x1="136" y1="96" x2="154" y2="96" />
              </g>
            ) : isSadOrTired ? (
              // Ojos preocupados o cansados con reflejo
              <g>
                <circle cx="95" cy="95" r="9" fill="#1E1B4B" />
                <circle cx="145" cy="95" r="9" fill="#1E1B4B" />
                <circle cx="97" cy="92" r="3.2" fill="#FFFFFF" />
                <circle cx="147" cy="92" r="3.2" fill="#FFFFFF" />
                {/* Cejas caídas */}
                <path d="M88 84 Q96 87 104 84" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M136 84 Q144 87 152 84" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </g>
            ) : (
              // Ojos felices, brillantes y grandes
              <g>
                <ellipse cx="95" cy="95" rx="10" ry="11" fill="#1E1B4B" />
                <ellipse cx="145" cy="95" rx="10" ry="11" fill="#1E1B4B" />
                {/* Gran brillo de luz */}
                <circle cx="98" cy="91" r="4.2" fill="#FFFFFF" />
                <circle cx="148" cy="91" r="4.2" fill="#FFFFFF" />
                <circle cx="92" cy="98" r="1.8" fill="#FFFFFF" />
                <circle cx="142" cy="98" r="1.8" fill="#FFFFFF" />
                {/* Cejas alegres */}
                <path d="M88 82 Q96 77 104 82" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M136 82 Q144 77 152 82" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </g>
            )}

            {/* Cachetitos Sonrosados (Blushing) */}
            <ellipse cx="76" cy="116" rx="9" ry="6" fill="#F472B6" opacity="0.65" />
            <ellipse cx="164" cy="116" rx="9" ry="6" fill="#F472B6" opacity="0.65" />

            {/* --- ACCESORIO: LENTES DE SOL --- */}
            {equippedItem === 'lentes_sol' && (
              <g>
                {/* Marco de lentes */}
                <rect x="76" y="85" width="38" height="24" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
                <rect x="126" y="85" width="38" height="24" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
                <line x1="114" y1="95" x2="126" y2="95" stroke="#F59E0B" strokeWidth="3" />
                <line x1="66" y1="94" x2="76" y2="94" stroke="#F59E0B" strokeWidth="2.5" />
                <line x1="164" y1="94" x2="174" y2="94" stroke="#F59E0B" strokeWidth="2.5" />
                {/* Brillo en cristal */}
                <line x1="82" y1="90" x2="90" y2="104" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="132" y1="90" x2="140" y2="104" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            )}

            {/* --- ACCESORIO: BIRRETE / GORRO DE GRADUACIÓN --- */}
            {equippedItem === 'gorro_graduacion' && (
              <g>
                {/* Base del birrete */}
                <path d="M100 52 L140 52 L136 68 L104 68 Z" fill="#1E293B" />
                {/* Rombo superior */}
                <polygon points="120,32 176,46 120,60 64,46" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
                {/* Botón central dorado */}
                <circle cx="120" cy="46" r="3.5" fill="#F59E0B" />
                {/* Borla dorada que cuelga */}
                <path d="M120 46 Q150 54 158 72" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
                <circle cx="158" cy="74" r="3" fill="#D97706" />
              </g>
            )}

            {/* --- ACCESORIO: BUFANDA COLEGIO FÉNIX --- */}
            {equippedItem === 'bufanda_fenix' && (
              <g>
                {/* Cuello de la bufanda (Azul Marino con rayas Doradas) */}
                <path
                  d="M74 156 C74 156, 120 170, 166 156 C176 172, 166 182, 120 184 C74 182, 64 172, 74 156 Z"
                  fill="#1E3A8A"
                  stroke="#172554"
                  strokeWidth="2"
                />
                {/* Rayas doradas */}
                <line x1="94" y1="162" x2="98" y2="178" stroke="#F59E0B" strokeWidth="4" />
                <line x1="142" y1="162" x2="138" y2="178" stroke="#F59E0B" strokeWidth="4" />
                {/* Caída de la bufanda hacia el lado izquierdo */}
                <path
                  d="M84 172 L72 216 L94 218 L102 174 Z"
                  fill="#1E3A8A"
                  stroke="#172554"
                  strokeWidth="1.5"
                />
                <line x1="75" y1="192" x2="97" y2="194" stroke="#F59E0B" strokeWidth="4" />
                <line x1="74" y1="205" x2="95" y2="207" stroke="#F59E0B" strokeWidth="4" />
                {/* Flecos */}
                <line x1="73" y1="216" x2="72" y2="223" stroke="#F59E0B" strokeWidth="2" />
                <line x1="79" y1="217" x2="79" y2="224" stroke="#F59E0B" strokeWidth="2" />
                <line x1="85" y1="217" x2="85" y2="224" stroke="#F59E0B" strokeWidth="2" />
                <line x1="92" y1="218" x2="92" y2="224" stroke="#F59E0B" strokeWidth="2" />
              </g>
            )}
          </svg>
        </motion.div>
      </div>

      {/* Lumix Name & Level Badge */}
      <div className="mt-2 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <h3 className="text-xl font-bold text-slate-800 tracking-tight font-heading">
            Lumix
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200">
            Nv. {level}
          </span>
        </div>
        <p className="text-xs font-medium text-slate-500">
          {isSleeping ? '😴 Descansando tranquilo' : isSadOrTired ? '💭 Necesita tu compañía y calma' : '✨ Tu confidente escolar'}
        </p>
      </div>

      {/* Quick Interactive Actions (Alimentar, Cariño, Agua, Respirar) */}
      {interactive && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button
            onClick={() => handleAction('pet')}
            title="Dar Cariño a Lumix"
            className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-white border border-rose-100 shadow-sm hover:shadow-md hover:bg-rose-50 text-rose-500 transition-all active:scale-95"
          >
            <Heart className="w-5 h-5 fill-rose-100" />
            <span className="text-[9px] font-bold text-slate-600 mt-0.5">Cariño</span>
          </button>

          <button
            onClick={() => handleAction('feed')}
            title="Alimentar Manzana Saludable"
            className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-white border border-emerald-100 shadow-sm hover:shadow-md hover:bg-emerald-50 text-emerald-600 transition-all active:scale-95"
          >
            <Apple className="w-5 h-5" />
            <span className="text-[9px] font-bold text-slate-600 mt-0.5">Comer</span>
          </button>

          <button
            onClick={() => handleAction('hydrate')}
            title="Hidratar con Agua Fresca"
            className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-white border border-sky-100 shadow-sm hover:shadow-md hover:bg-sky-50 text-sky-500 transition-all active:scale-95"
          >
            <Droplet className="w-5 h-5 fill-sky-100" />
            <span className="text-[9px] font-bold text-slate-600 mt-0.5">Agua</span>
          </button>

          <button
            onClick={() => handleAction('breathe')}
            title="Pausa Activa y Respiración 4-7-8"
            className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-white border border-teal-100 shadow-sm hover:shadow-md hover:bg-teal-50 text-teal-600 transition-all active:scale-95"
          >
            <Wind className="w-5 h-5" />
            <span className="text-[9px] font-bold text-slate-600 mt-0.5">Calma</span>
          </button>
        </div>
      )}
    </div>
  );
};
