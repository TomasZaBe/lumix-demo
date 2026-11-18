/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/screens/EstudianteHomeScreen.tsx
 *
 * Pantalla principal del Estudiante en React Native:
 * - Mascota Lumix (react-native-svg)
 * - Barras de Energía y Ánimo
 * - Semáforo Diario (< 45s SLA)
 * - Botón de Alerta Socioemocional (< 2s SLA)
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { LumixPet } from '../components/LumixPet';
import { mockService, LumixState } from '../services/mockService';
import { MobileUser } from '../services/authService';
import SemaforoModal from '../components/SemaforoModal';
import BotonAlertaModal from '../components/BotonAlertaModal';

interface Props {
  user: MobileUser;
  onLogout: () => void;
}

export default function EstudianteHomeScreen({ user, onLogout }: Props) {
  const [petState, setPetState] = useState<LumixState>(mockService.getLumixState());
  const [modalSemaforo, setModalSemaforo] = useState(false);
  const [modalAlerta, setModalAlerta] = useState(false);

  const handleAction = (action: 'feed' | 'pet' | 'hydrate' | 'breathe') => {
    const res = mockService.interactWithLumix(action);
    setPetState(res.state);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{user.nombre}</Text>
            <Text style={styles.course}>{user.curso} · RUT: {user.rut}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.coinsBadge}>
              <Text style={styles.coinsText}>🪙 {petState.coins}</Text>
            </View>
            <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
              <Text style={styles.logoutText}>Salir</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mascota Lumix */}
        <View style={styles.petCard}>
          <Text style={styles.badgeLevel}>NIVEL {petState.level} · {petState.title}</Text>
          <LumixPet
            energy={petState.energy}
            happiness={petState.happiness}
            level={petState.level}
            equippedItem={petState.equippedItem}
            onAction={handleAction}
          />
        </View>

        {/* Barras de Energía y Ánimo */}
        <View style={styles.metricsCard}>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>⚡ Energía & Autocuidado</Text>
            <Text style={styles.metricVal}>{petState.energy}%</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${petState.energy}%`, backgroundColor: '#10B981' }]} />
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>💖 Ánimo & Bienestar</Text>
            <Text style={styles.metricVal}>{petState.happiness}%</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${petState.happiness}%`, backgroundColor: '#F43F5E' }]} />
          </View>
        </View>

        {/* Semáforo Diario (< 45s SLA) */}
        <TouchableOpacity style={styles.btnSemaforo} onPress={() => setModalSemaforo(true)}>
          <Text style={styles.btnIcon}>🚦</Text>
          <View>
            <Text style={styles.btnTitle}>Semáforo Emocional Diario</Text>
            <Text style={styles.btnSubtitle}>Check-in rápido en menos de 45 segundos</Text>
          </View>
        </TouchableOpacity>

        {/* Botón de Alerta Socioemocional (< 2s SLA) */}
        <TouchableOpacity style={styles.btnAlerta} onPress={() => setModalAlerta(true)}>
          <Text style={styles.btnAlertaTitle}>🚨 Necesito hablar con alguien</Text>
          <Text style={styles.btnAlertaSubtitle}>Aviso confidencial a Dupla Psicosocial (&lt; 2s)</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modales */}
      <SemaforoModal
        visible={modalSemaforo}
        onClose={() => setModalSemaforo(false)}
        onSaved={() => setPetState(mockService.getLumixState())}
      />
      <BotonAlertaModal
        visible={modalAlerta}
        onClose={() => setModalAlerta(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F9FF' },
  container: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  name: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  course: { fontSize: 11, color: '#64748B' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  coinsBadge: { backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  coinsText: { fontSize: 11, fontWeight: '700', color: '#4338CA' },
  logoutBtn: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  logoutText: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  petCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, alignItems: 'center', marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  badgeLevel: { fontSize: 10, fontWeight: '800', color: '#6366F1', letterSpacing: 0.8, marginBottom: 8 },
  metricsCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  metricLabel: { fontSize: 11, fontWeight: '700', color: '#334155' },
  metricVal: { fontSize: 11, fontWeight: '800', color: '#0F172A' },
  barTrack: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, marginBottom: 12, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  btnSemaforo: { backgroundColor: '#4F46E5', borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  btnIcon: { fontSize: 24 },
  btnTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  btnSubtitle: { color: '#C7D2FE', fontSize: 11 },
  btnAlerta: { backgroundColor: '#E11D48', borderRadius: 18, padding: 16, alignItems: 'center' },
  btnAlertaTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  btnAlertaSubtitle: { color: '#FFE4E6', fontSize: 10, marginTop: 2 },
});
