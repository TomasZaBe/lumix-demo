/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/TiendaLumixModal.tsx
 *
 * MÓDULO A: Tienda de Personalización de Lumix
 * - Desbloqueo de accesorios (Bufanda Fénix, Birrete, Lentes, Capa, Aureola)
 * - Monedas virtuales NO MONETIZABLES obtenidas mediante misiones diarias y check-in
 */

import React, { useState } from 'react';
import { X, Sparkles, Check, Lock, ShoppingBag } from 'lucide-react';
import { mockService, StoreItem, LumixState } from '../services/mockService';

interface TiendaLumixModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStateChange: (newState: LumixState) => void;
}

export const TiendaLumixModal: React.FC<TiendaLumixModalProps> = ({
  isOpen,
  onClose,
  onStateChange,
}) => {
  const [items, setItems] = useState<StoreItem[]>(mockService.getStoreItems());
  const [coins, setCoins] = useState(mockService.getLumixState().coins);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAction = (item: StoreItem) => {
    const res = mockService.buyOrEquipItem(item.id);
    setToastMessage(res.message);
    setItems(mockService.getStoreItems());
    setCoins(res.state.coins);
    onStateChange(res.state);

    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base leading-tight font-heading">
                Tienda de Lumix
              </h3>
              <p className="text-[11px] text-slate-500">Personaliza a tu hipopótamo</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-bold">
              🪙 <span>{coins}</span>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Info non-monetizable */}
        <div className="bg-amber-50/70 border-b border-amber-100 px-4 py-2 text-[10px] text-amber-900 flex items-center justify-between">
          <span>✨ Monedas ganadas cuidando tu bienestar emocional.</span>
          <span className="font-bold">100% no monetizable</span>
        </div>

        {toastMessage && (
          <div className="mx-4 mt-3 p-2 bg-indigo-50 border border-indigo-200 rounded-xl text-center text-xs font-semibold text-indigo-800 animate-fade-in">
            {toastMessage}
          </div>
        )}

        {/* Items Grid */}
        <div className="p-4 overflow-y-auto space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                item.equipado
                  ? 'border-indigo-500 bg-indigo-50/60 shadow-sm'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl border border-slate-200/80 shadow-inner">
                  {item.icono}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span>{item.nombre}</span>
                    {item.equipado && (
                      <span className="px-1.5 py-0.2 bg-indigo-600 text-white text-[9px] rounded font-bold">
                        Puesto
                      </span>
                    )}
                  </h5>
                  <p className="text-[10px] text-slate-500 line-clamp-1 max-w-[150px]">
                    {item.descripcion}
                  </p>
                </div>
              </div>

              <div>
                {item.desbloqueado ? (
                  <button
                    onClick={() => handleAction(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      item.equipado
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200'
                    }`}
                  >
                    {item.equipado ? 'Quitar' : 'Equipar'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleAction(item)}
                    disabled={coins < item.precio}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                      coins >= item.precio
                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-200 active:scale-95'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    }`}
                  >
                    <span>🪙 {item.precio}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
