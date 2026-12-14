/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * [FRONT-END APP ENTRY]
 * Ruta: src/App.tsx
 *
 * Plataforma "Mascota Virtual Lumix de Convivencia Escolar" (Colegio Fénix)
 * Separación Estricta de Entornos:
 * 1. APP MÓVIL (React Native / Expo SDK 57):
 *    - Usuarios: Estudiantes y Apoderados
 *    - Flujo obligatorio de Login por RUT (sin pedir correos a menores de edad)
 * 2. PORTAL WEB (React / Vite):
 *    - Usuarios: Docente Jefe, Dupla Psicosocial y Equipo Directivo / UTP
 *    - Flujo obligatorio de Login Institucional con email / RUT y contraseña
 * 3. ARQUITECTURA DE CÓDIGO:
 *    - Inspección de los repositorios separados `/lumix-mobile` y `/lumix-web`
 */

import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Globe,
  FolderTree,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Megaphone,
} from 'lucide-react';
import { supabaseHabilitado, supabaseMovil } from './services/supabase';
import { authService, MobileUser, WebUser, PADRON_MOVIL } from './services/authService';
import { mockService, LumixState, AlertTicket } from './services/mockService';

// Mobile Screens & Components
import { MobileFrame } from './components/MobileFrame';
import { MobileLoginScreen } from './components/mobile/MobileLoginScreen';
import { StudentMobileView } from './components/StudentMobileView';
import { ApoderadoView } from './components/ApoderadoView';
import { SemaforoModal } from './components/SemaforoModal';
import { BotonAlertaModal } from './components/BotonAlertaModal';
import { LumixChatbotModal } from './components/LumixChatbotModal';
import { TipsPreventivosModal } from './components/TipsPreventivosModal';
import { TiendaLumixModal } from './components/TiendaLumixModal';
import { ComunicadosModal } from './components/ComunicadosModal';

// Web Screens & Components
import { WebLoginScreen } from './components/web/WebLoginScreen';
import { WebPortalContainer } from './components/web/WebPortalContainer';
import { CodeExplorerView } from './components/CodeExplorerView';
import { JuegoVueloModal } from './components/JuegoVueloModal';
import { MemoriceModal } from './components/MemoriceModal';

type PlatformMode = 'mobile' | 'web' | 'architecture';

// Deja activo en mockService al estudiante de la sesión móvil: el propio estudiante,
// o el pupilo si quien entró es un apoderado.
function activarEstudianteDeSesion(user: MobileUser) {
  const rut =
    user.rol === 'estudiante'
      ? user.rut
      : PADRON_MOVIL.apoderados.find((a) => a.rut === user.rut)?.pupiloRut;
  if (rut) mockService.setStudentByRut(rut);
}

export default function App() {
  const [platformMode, setPlatformMode] = useState<PlatformMode>('mobile');

  // Authentication states
  const [mobileUser, setMobileUser] = useState<MobileUser | null>(() => {
    const session = authService.getMobileSession();
    if (session) activarEstudianteDeSesion(session);
    return session;
  });
  const [webUser, setWebUser] = useState<WebUser | null>(authService.getWebSession());

  // Con Supabase, descarta las sesiones guardadas que ya no son válidas (expiradas o cerradas)
  useEffect(() => {
    authService.sincronizarSesiones().then(({ mobile, web }) => {
      setMobileUser(mobile);
      setWebUser(web);
    });
  }, []);

  // Pet state
  const [lumixState, setLumixState] = useState<LumixState>(mockService.getLumixState());
  const [isSimulatorMode, setIsSimulatorMode] = useState(true);

  // Modals state for mobile student experience
  const [isSemaforoOpen, setIsSemaforoOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const [isTiendaOpen, setIsTiendaOpen] = useState(false);
  const [juegoAbierto, setJuegoAbierto] = useState<'vuelo' | 'memorice' | null>(null);
  const [isComunicadosOpen, setIsComunicadosOpen] = useState(false);

  // Comunicados: contador de no leídos y aviso cuando llega uno nuevo en vivo
  const [comunicadosNoLeidos, setComunicadosNoLeidos] = useState(
    mockService.getComunicados().filter((c) => !c.leido).length
  );
  const [comunicadoNuevo, setComunicadoNuevo] = useState<string | null>(null);

  const contarNoLeidos = () => setComunicadosNoLeidos(mockService.getComunicados().filter((c) => !c.leido).length);

  useEffect(() => {
    if (mobileUser?.rol !== 'estudiante') return;
    mockService.cargarComunicados().then(contarNoLeidos).catch(() => undefined);
    if (!supabaseHabilitado) return;
    // Realtime respeta RLS: solo llegan los comunicados generales y los de su curso
    const canal = supabaseMovil!
      .channel(`comunicados-${mobileUser.rut}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comunicados' }, (payload) => {
        const nuevo = payload.new as { titulo?: string; remitente_nombre?: string };
        setComunicadoNuevo(`${nuevo.remitente_nombre ?? 'Colegio Fénix'}: ${nuevo.titulo ?? 'Nuevo comunicado'}`);
        setTimeout(() => setComunicadoNuevo(null), 6000);
        mockService.cargarComunicados().then(contarNoLeidos).catch(() => undefined);
      })
      .subscribe();
    return () => {
      supabaseMovil!.removeChannel(canal);
    };
  }, [mobileUser?.rut, mobileUser?.rol]);

  // Live alert notification popup
  const [lastEmittedAlert, setLastEmittedAlert] = useState<AlertTicket | null>(null);

  const handleTicketEmitted = (ticket: AlertTicket) => {
    setLastEmittedAlert(ticket);
    setTimeout(() => setLastEmittedAlert(null), 5000);
  };

  const handleMobileLogin = (user: MobileUser) => {
    activarEstudianteDeSesion(user);
    setLumixState(mockService.getLumixState());
    setMobileUser(user);
  };

  const handleMobileLogout = () => {
    authService.logoutMobile();
    setMobileUser(null);
  };

  const handleWebLogin = (user: WebUser) => {
    setWebUser(user);
  };

  const handleWebLogout = () => {
    authService.logoutWeb();
    setWebUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800">
      {/* Platform Switcher Header */}
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Logo & School Context */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-lg shadow-md">
              🦛
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold font-heading text-white">
                  Plataforma Lumix · Colegio Fénix
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Valparaíso
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Arquitectura desacoplada: App Móvil (Expo) y Portal Web (React + Vite)
              </p>
            </div>
          </div>

          {/* Platform Mode Selector */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800 self-start sm:self-auto">
            {/* 1. App Móvil (Estudiante / Apoderado) */}
            <button
              onClick={() => setPlatformMode('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                platformMode === 'mobile'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>App Móvil (Estudiante / Apoderado)</span>
              {mobileUser && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 ml-0.5" title="Sesión activa" />
              )}
            </button>

            {/* 2. Portal Web (Docente / Dupla / Directivo) */}
            <button
              onClick={() => setPlatformMode('web')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                platformMode === 'web'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Portal Web (Docente / Dupla / Directivo)</span>
              {webUser && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 ml-0.5" title="Sesión activa" />
              )}
            </button>

            {/* 3. Estructura de Repositorios */}
            <button
              onClick={() => setPlatformMode('architecture')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                platformMode === 'architecture'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-amber-300'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Código & Carpetas</span>
            </button>
          </div>
        </div>
      </header>

      {/* Real-time Ticket Notification Toast */}
      {lastEmittedAlert && (
        <div className="fixed top-16 right-4 z-50 max-w-sm bg-rose-600 text-white p-3.5 rounded-2xl shadow-2xl border-2 border-white animate-bounce flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold">🚨 Alerta emitida a Convivencia Escolar</p>
            <p className="text-[11px] text-rose-100">
              Folio {lastEmittedAlert.id}. Cambia al "Portal Web" (Dupla Psicosocial) para verla llegar y gestionarla.
            </p>
          </div>
        </div>
      )}

      {comunicadoNuevo && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-sm bg-indigo-600 text-white p-3.5 rounded-2xl shadow-2xl border-2 border-white flex items-start gap-2.5 animate-fade-in">
          <Megaphone className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold">📢 Nuevo comunicado</p>
            <p className="text-[11px] text-indigo-100">{comunicadoNuevo}</p>
          </div>
        </div>
      )}

      {/* Main Experience Body */}
      <main className="flex-1 flex flex-col">
        {/* ============================================================== */}
        {/* PLATAFORMA 1: APP MÓVIL (React Native / Expo SDK 57)           */}
        {/* ============================================================== */}
        {platformMode === 'mobile' && (
          <div className="flex-1 flex flex-col justify-center items-center py-4">
            {/* Desktop Simulator Toggle Bar */}
            <div className="hidden md:flex items-center justify-between w-full max-w-[390px] mb-2 px-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">
                {mobileUser
                  ? `Sesión: ${mobileUser.nombre} (${mobileUser.rol === 'estudiante' ? mobileUser.curso : 'Apoderado'})`
                  : 'Pantalla de Login Móvil'}
              </span>
              <button
                onClick={() => setIsSimulatorMode(!isSimulatorMode)}
                className="text-indigo-600 hover:underline font-semibold flex items-center gap-1"
              >
                {isSimulatorMode ? (
                  <>
                    <Maximize2 className="w-3 h-3" /> Pantalla completa
                  </>
                ) : (
                  <>
                    <Minimize2 className="w-3 h-3" /> Modo smartphone
                  </>
                )}
              </button>
            </div>

            <MobileFrame
              isSimulatorMode={isSimulatorMode}
              onToggleSimulator={() => setIsSimulatorMode(!isSimulatorMode)}
            >
              {!mobileUser ? (
                /* Login Screen Móvil */
                <MobileLoginScreen onLoginSuccess={handleMobileLogin} />
              ) : mobileUser.rol === 'estudiante' ? (
                /* Pantalla de Estudiante */
                <StudentMobileView
                  onOpenSemaforo={() => setIsSemaforoOpen(true)}
                  onOpenAlert={() => setIsAlertOpen(true)}
                  onOpenChat={() => setIsChatOpen(true)}
                  onOpenTips={() => setIsTipsOpen(true)}
                  onOpenTienda={() => setIsTiendaOpen(true)}
                  onOpenComunicados={() => setIsComunicadosOpen(true)}
                  onOpenVuelo={() => setJuegoAbierto('vuelo')}
                  onOpenMemorice={() => setJuegoAbierto('memorice')}
                  comunicadosNoLeidos={comunicadosNoLeidos}
                  lumixState={lumixState}
                  onStateUpdate={setLumixState}
                  onLogout={handleMobileLogout}
                />
              ) : (
                /* Pantalla de Apoderado */
                <ApoderadoView onLogout={handleMobileLogout} />
              )}
            </MobileFrame>
          </div>
        )}

        {/* ============================================================== */}
        {/* PLATAFORMA 2: PORTAL WEB (React + Vite)                         */}
        {/* ============================================================== */}
        {platformMode === 'web' && (
          <div className="flex-1 flex flex-col">
            {!webUser ? (
              /* Login Screen Web Institucional */
              <WebLoginScreen onLoginSuccess={handleWebLogin} />
            ) : (
              /* Portal Web para usuarios autenticados */
              <WebPortalContainer user={webUser} onLogout={handleWebLogout} />
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* PLATAFORMA 3: VISOR DE CÓDIGO Y ESTRUCTURA DE REPOSITORIOS      */}
        {/* ============================================================== */}
        {platformMode === 'architecture' && <CodeExplorerView />}
      </main>

      {/* Modales de la App Móvil de Estudiante */}
      <SemaforoModal
        isOpen={isSemaforoOpen}
        onClose={() => setIsSemaforoOpen(false)}
        onComplete={() => setLumixState(mockService.getLumixState())}
      />

      <BotonAlertaModal
        isOpen={isAlertOpen}
        onClose={() => setIsAlertOpen(false)}
        onTicketEmitted={handleTicketEmitted}
      />

      <LumixChatbotModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpenAlert={() => {
          setIsChatOpen(false);
          setIsAlertOpen(true);
        }}
      />

      <TipsPreventivosModal
        isOpen={isTipsOpen}
        onClose={() => setIsTipsOpen(false)}
        onCompleteExercise={() => setLumixState(mockService.getLumixState())}
      />

      <TiendaLumixModal
        isOpen={isTiendaOpen}
        onClose={() => setIsTiendaOpen(false)}
        onStateChange={setLumixState}
      />

      <JuegoVueloModal isOpen={juegoAbierto === 'vuelo'} onClose={() => setJuegoAbierto(null)} onStateChange={setLumixState} />
      <MemoriceModal isOpen={juegoAbierto === 'memorice'} onClose={() => setJuegoAbierto(null)} onStateChange={setLumixState} />

      <ComunicadosModal
        isOpen={isComunicadosOpen}
        onClose={() => setIsComunicadosOpen(false)}
        onRead={contarNoLeidos}
      />
    </div>
  );
}
