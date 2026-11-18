/**
 * [FRONT-END MÓVIL - Expo/React Native & WEB]
 * Ruta: src/components/ApoderadoView.tsx
 *
 * MÓDULO 1: Vista de Apoderados / Tutores Legales en la App Móvil
 * - Totalmente responsive y adaptado a pantallas de smartphone (Android / iOS)
 * - Visualización del estado general de la mascota de su pupilo (Lucas Tapia - 1° Medio A)
 * - Resguardo de privacidad: sólo métricas de bienestar y hábitos, sin invadir reflexiones íntimas (Ley N° 21.430)
 * - Comunicados institucionales dirigidos a la familia
 * - Cápsulas de crianza respetuosa y contención adolescente
 */

import React from 'react';
import {
  Heart,
  ShieldCheck,
  BookOpen,
  Bell,
  UserCheck,
  LogOut,
  Flame,
  Zap,
  Sparkles,
  Award,
  ChevronRight,
  Phone,
} from 'lucide-react';
import { mockService } from '../services/mockService';
import { LumixAvatar } from './LumixAvatar';

interface ApoderadoViewProps {
  onLogout?: () => void;
}

export const ApoderadoView: React.FC<ApoderadoViewProps> = ({ onLogout }) => {
  const student = mockService.getStudent();
  const petState = mockService.getLumixState();
  const comunicados = mockService.getComunicados();

  return (
    <div className="flex flex-col h-full bg-slate-100 overflow-y-auto pb-8">
      {/* Native Mobile App Bar */}
      <div className="px-4 pt-3 pb-2.5 flex items-center justify-between bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {student.apoderadoNombre.charAt(0)}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 leading-tight">
              {student.apoderadoNombre}
            </h4>
            <p className="text-[10px] text-blue-700 font-semibold flex items-center gap-1">
              <UserCheck className="w-3 h-3" /> Apoderada · Colegio Fénix
            </p>
          </div>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            title="Cerrar sesión"
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-[11px] font-semibold transition-colors border border-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* Banner Pupilo Asignado */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-indigo-900 text-white shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-blue-100">
              Ficha del Pupilo
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-black/20 px-2 py-0.5 rounded-full">
              <Flame className="w-3.5 h-3.5 fill-amber-300" /> {petState.streakDays} días seguidos
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold font-heading text-white">
              {student.nombre}
            </h3>
            <p className="text-xs text-blue-100">
              {student.curso} · RUT: {student.rut}
            </p>
          </div>
        </div>

        {/* Card: Lumix de tu Pupilo */}
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🦛</span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 font-heading">
                  Mascota Lumix de {student.nombre.split(' ')[0]}
                </h4>
                <p className="text-[10px] text-slate-500">
                  {petState.title} · Nivel {petState.level}
                </p>
              </div>
            </div>

            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-bold">
              Nivel {petState.level}
            </span>
          </div>

          {/* Visual Avatar de Lumix adaptado */}
          <div className="py-1 flex justify-center">
            <LumixAvatar
              energy={petState.energy}
              happiness={petState.happiness}
              level={petState.level}
              equippedItem={petState.equippedItem}
              interactive={false}
              size="sm"
            />
          </div>

          {/* Barras de Energía y Ánimo */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span className="flex items-center gap-1 text-emerald-700">
                  <Zap className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" /> Energía & Autocuidado:
                </span>
                <span className="font-bold text-emerald-800">{petState.energy}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                  style={{ width: `${petState.energy}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span className="flex items-center gap-1 text-rose-600">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> Ánimo Reportado:
                </span>
                <span className="font-bold text-rose-700">{petState.happiness}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-400 to-pink-500 rounded-full"
                  style={{ width: `${petState.happiness}%` }}
                />
              </div>
            </div>
          </div>

          {/* Nota Legal de Privacidad Asimétrica (Ley 21.430) */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-[10px] text-slate-600 leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Resguardo de privacidad (Ley N° 21.430):</strong> Se comparte el estado de salud general de Lumix sin divulgar reflexiones íntimas o notas privadas del estudiante.
            </div>
          </div>
        </div>

        {/* Cápsula de Crianza Respetuosa del Mes */}
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 font-heading">
                Cápsula de Crianza del Mes
              </h4>
              <p className="text-[10px] text-slate-500">Dupla Psicosocial · Colegio Fénix</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-slate-700 space-y-2">
            <h5 className="font-bold text-amber-950 text-xs">
              ¿Cómo acompañar a un adolescente en época de pruebas?
            </h5>
            <p className="text-[11px] leading-relaxed">
              1. <strong>Valida el esfuerzo, no solo la nota:</strong> En lugar de preguntar "¿cuánto te sacaste?", prueba con "¿cómo te sentiste preparando la materia?".
            </p>
            <p className="text-[11px] leading-relaxed">
              2. <strong>Fomenta pausas reales:</strong> Estudiar más de 2 horas sin descanso satura la atención. Invítalo a una pausa activa de 10 minutos para tomar agua.
            </p>
          </div>
        </div>

        {/* Comunicados Oficiales para Apoderados */}
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 font-heading">
                  Comunicados para Apoderados
                </h4>
                <p className="text-[10px] text-slate-500">Canal unidireccional oficial</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {comunicados.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1"
              >
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span className="font-bold text-indigo-700">{c.emisor}</span>
                  <span>{c.fecha}</span>
                </div>
                <h6 className="text-xs font-bold text-slate-800">{c.titulo}</h6>
                <p className="text-[11px] text-slate-600 leading-relaxed">{c.mensaje}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
