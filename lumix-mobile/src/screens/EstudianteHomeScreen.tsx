/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/screens/EstudianteHomeScreen.tsx
 *
 * Pantalla principal del Estudiante:
 * - Mascota Lumix con barras de Energía, Ánimo y XP; racha y monedas
 * - Semáforo diario, chat con Lumix, respiración 4-7-8, tienda y comunicados
 * - Mini-juegos con Lumix: "Lumix Vuela" y "Memorice de emociones"
 * - Botón de Alerta Socioemocional ("🚨 Necesito hablar con alguien")
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LumixPet } from '../components/LumixPet';
import { ProgressBar } from '../components/ProgressBar';
import SemaforoModal from '../components/SemaforoModal';
import BotonAlertaModal from '../components/BotonAlertaModal';
import ChatModal from '../components/ChatModal';
import TipsModal from '../components/TipsModal';
import TiendaModal from '../components/TiendaModal';
import ComunicadosModal from '../components/ComunicadosModal';
import JuegoVueloModal from '../components/JuegoVueloModal';
import MemoriceModal from '../components/MemoriceModal';
import { mockService, LumixState, semaforoRespondidoHoy, AccionLumix } from '../services/mockService';
import { colors } from '../theme';
import { supabase } from '../supabase';

interface Props {
  onLogout: () => void;
}

type ModalAbierto = 'semaforo' | 'alerta' | 'chat' | 'tips' | 'tienda' | 'comunicados' | 'vuelo' | 'memorice' | null;

export default function EstudianteHomeScreen({ onLogout }: Props) {
  const student = mockService.getStudent();
  const [pet, setPet] = useState<LumixState>(mockService.getLumixState());
  const [modal, setModal] = useState<ModalAbierto>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [noLeidos, setNoLeidos] = useState(mockService.getComunicados().filter((c) => !c.leido).length);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mostrarToast = (mensaje: string) => {
    setToast(mensaje);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const interactuar = (action: AccionLumix) => {
    const res = mockService.interactWithLumix(action);
    setPet(res.state);
    mostrarToast(res.message);
  };

  // Bandeja de comunicados: se carga al entrar y se actualiza en vivo (Supabase Realtime, filtrado por RLS)
  const contarNoLeidos = () => setNoLeidos(mockService.getComunicados().filter((c) => !c.leido).length);
  useEffect(() => {
    mockService.cargarComunicados().then(contarNoLeidos).catch(() => undefined);
    if (!supabase) return;
    const canal = supabase
      .channel(`comunicados-${student.rut}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comunicados' }, (payload) => {
        const nuevo = payload.new as { titulo?: string };
        mostrarToast(`📢 Nuevo comunicado: ${nuevo.titulo ?? 'revisa tu bandeja'}`);
        mockService.cargarComunicados().then(contarNoLeidos).catch(() => undefined);
      })
      .subscribe();
    return () => {
      supabase?.removeChannel(canal);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student.rut]);

  const refrescar = () => setPet(mockService.getLumixState());
  const cerrar = () => setModal(null);
  const respondidoHoy = semaforoRespondidoHoy(pet);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {/* Barra superior */}
      <View style={styles.appBar}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{student.nombre.charAt(0)}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>
              {student.nombre}
            </Text>
            <Text style={styles.userSub}>
              {student.curso} · RUT: {student.rut}
            </Text>
          </View>
        </View>
        <View style={styles.badges}>
          <Text style={styles.streak}>🔥 {pet.streakDays}d</Text>
          <TouchableOpacity onPress={() => setModal('tienda')}>
            <Text style={styles.coins}>🪙 {pet.coins}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setModal('comunicados')} style={styles.iconBtn} accessibilityLabel="Comunicados">
            <Text style={styles.iconText}>🔔</Text>
            {noLeidos > 0 && <View style={styles.dot} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={onLogout} style={styles.iconBtn} accessibilityLabel="Cerrar sesión">
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {toast && <Text style={styles.toast}>{toast}</Text>}

        {/* Mascota */}
        <View style={styles.petCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.titleChip}>🏅 {pet.title}</Text>
            <TouchableOpacity onPress={() => setModal('tienda')}>
              <Text style={styles.storeChip}>🛍️ Tienda</Text>
            </TouchableOpacity>
          </View>

          <LumixPet energy={pet.energy} happiness={pet.happiness} equippedItem={pet.equippedItem} onAction={interactuar} />

          <View style={styles.bars}>
            <ProgressBar label="⚡ Energía & Autocuidado" value={`${pet.energy}%`} percent={pet.energy} color={colors.emerald500} labelColor={colors.emerald700} />
            <ProgressBar label="💖 Ánimo & Bienestar" value={`${pet.happiness}%`} percent={pet.happiness} color={colors.rose500} labelColor={colors.rose600} />
            <ProgressBar
              label={`Experiencia · Nivel ${pet.level}`}
              value={`${pet.xp} / ${pet.xpMax} XP`}
              percent={(pet.xp / pet.xpMax) * 100}
              color={colors.indigo500}
              labelColor={colors.slate500}
              height={6}
            />
          </View>
        </View>

        {/* Semáforo diario */}
        <TouchableOpacity
          style={[styles.semaforo, respondidoHoy ? styles.semaforoHecho : styles.semaforoPendiente]}
          onPress={() => setModal('semaforo')}
          activeOpacity={0.85}
        >
          <Text style={styles.semaforoEmoji}>{respondidoHoy ? '✅' : '🚦'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.semaforoTitle, respondidoHoy && { color: colors.emerald900 }]}>
              {respondidoHoy ? '¡Semáforo diario completado!' : 'Check-in emocional diario'}
            </Text>
            <Text style={[styles.semaforoSub, respondidoHoy && { color: colors.emerald700 }]}>
              {respondidoHoy ? 'Registrado hoy · Puedes volver a editarlo' : 'Solo 3 toques en menos de 45 seg (+25 XP y +15 Ánimo)'}
            </Text>
          </View>
          <Text style={[styles.semaforoCta, respondidoHoy && styles.semaforoCtaHecho]}>{respondidoHoy ? 'Ver' : 'Iniciar'}</Text>
        </TouchableOpacity>

        {/* Accesos rápidos */}
        <View style={styles.grid}>
          <TouchableOpacity style={styles.gridBtn} onPress={() => setModal('chat')}>
            <Text style={[styles.gridIcon, { backgroundColor: colors.indigo100 }]}>💬</Text>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.gridTitle}>Hablar con Lumix</Text>
              <Text style={styles.gridSub}>Contención segura IA</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gridBtn} onPress={() => setModal('tips')}>
            <Text style={[styles.gridIcon, { backgroundColor: colors.teal100 }]}>🌬️</Text>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.gridTitle}>Respiración 4-7-8</Text>
              <Text style={styles.gridSub}>Pausas activas</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Mini-juegos */}
        <View style={styles.grid}>
          <TouchableOpacity style={styles.gridBtn} onPress={() => setModal('vuelo')}>
            <Text style={[styles.gridIcon, { backgroundColor: colors.sky100 }]}>🎈</Text>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.gridTitle}>Lumix Vuela</Text>
              <Text style={styles.gridSub}>Esquiva los lápices</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gridBtn} onPress={() => setModal('memorice')}>
            <Text style={[styles.gridIcon, { backgroundColor: colors.amber100 }]}>🧠</Text>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.gridTitle}>Memorice</Text>
              <Text style={styles.gridSub}>Emociones en pares</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Botón de alerta */}
        <TouchableOpacity style={styles.alertBtn} onPress={() => setModal('alerta')}>
          <Text style={styles.alertText}>🚨 Necesito hablar con alguien</Text>
        </TouchableOpacity>
        <Text style={styles.alertCaption}>Conexión directa y confidencial con la Dupla Psicosocial del Colegio Fénix</Text>
      </ScrollView>

      <SemaforoModal visible={modal === 'semaforo'} onClose={cerrar} onSaved={refrescar} onOpenAlert={() => setModal('alerta')} />
      <BotonAlertaModal visible={modal === 'alerta'} onClose={cerrar} />
      <ChatModal visible={modal === 'chat'} onClose={cerrar} onOpenAlert={() => setModal('alerta')} />
      <TipsModal visible={modal === 'tips'} onClose={cerrar} onCompleteExercise={refrescar} />
      <TiendaModal visible={modal === 'tienda'} onClose={cerrar} onStateChange={setPet} />
      <JuegoVueloModal visible={modal === 'vuelo'} onClose={cerrar} onStateChange={setPet} />
      <MemoriceModal visible={modal === 'memorice'} onClose={cerrar} onStateChange={setPet} />
      <ComunicadosModal
        visible={modal === 'comunicados'}
        onClose={cerrar}
        onRead={contarNoLeidos}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.indigo50 },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.indigo100,
    gap: 8,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.indigo600, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  userName: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  userSub: { fontSize: 10, color: colors.slate500 },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streak: { fontSize: 12, fontWeight: '800', color: colors.amber700, backgroundColor: colors.amber50, borderWidth: 1, borderColor: colors.amber200, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  coins: { fontSize: 12, fontWeight: '800', color: colors.indigo700, backgroundColor: colors.indigo50, borderWidth: 1, borderColor: colors.indigo200, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  iconBtn: { padding: 4 },
  iconText: { fontSize: 18, color: colors.slate600 },
  logoutText: { fontSize: 11, fontWeight: '700', color: colors.slate500 },
  dot: { position: 'absolute', top: 4, right: 3, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.rose500 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  toast: { backgroundColor: colors.indigo600, color: colors.white, fontSize: 12, fontWeight: '700', textAlign: 'center', padding: 10, borderRadius: 14, overflow: 'hidden' },
  petCard: { backgroundColor: colors.white, borderRadius: 28, padding: 16, borderWidth: 1, borderColor: colors.sky100, gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleChip: { fontSize: 10, fontWeight: '800', color: colors.indigo600, backgroundColor: colors.indigo50, borderWidth: 1, borderColor: colors.indigo100, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: 'hidden', textTransform: 'uppercase' },
  storeChip: { fontSize: 11, fontWeight: '700', color: colors.slate600, borderWidth: 1, borderColor: colors.slate200, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  bars: { gap: 10, marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.slate100 },
  semaforo: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 24, borderWidth: 1 },
  semaforoPendiente: { backgroundColor: colors.indigo600, borderColor: colors.indigo600 },
  semaforoHecho: { backgroundColor: colors.emerald50, borderColor: colors.emerald200 },
  semaforoEmoji: { fontSize: 28 },
  semaforoTitle: { fontSize: 14, fontWeight: '800', color: colors.white },
  semaforoSub: { fontSize: 11, color: colors.indigo100, marginTop: 2 },
  semaforoCta: { fontSize: 12, fontWeight: '800', color: colors.white, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, overflow: 'hidden' },
  semaforoCtaHecho: { color: colors.emerald700, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.emerald200 },
  grid: { flexDirection: 'row', gap: 10 },
  gridBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.slate200 },
  gridIcon: { fontSize: 20, width: 38, height: 38, borderRadius: 12, textAlign: 'center', textAlignVertical: 'center', lineHeight: 38, overflow: 'hidden' },
  gridTitle: { fontSize: 12, fontWeight: '800', color: colors.slate800 },
  gridSub: { fontSize: 10, color: colors.slate500 },
  alertBtn: { backgroundColor: colors.rose600, borderRadius: 20, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.rose500, elevation: 4 },
  alertText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  alertCaption: { fontSize: 11, color: colors.slate400, textAlign: 'center', marginTop: -6 },
});
