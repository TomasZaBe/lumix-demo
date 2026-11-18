/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/screens/ApoderadoHomeScreen.tsx
 *
 * Pantalla principal del Apoderado en React Native:
 * - Visualización del estado general de bienestar del pupilo (Lucas Tapia)
 * - Resguardo de privacidad según Ley N° 21.430
 * - Cápsulas de crianza respetuosa y comunicados oficiales
 */

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { mockService } from '../services/mockService';
import { MobileUser } from '../services/authService';
import { LumixPet } from '../components/LumixPet';

interface Props {
  user: MobileUser;
  onLogout: () => void;
}

export default function ApoderadoHomeScreen({ user, onLogout }: Props) {
  const petState = mockService.getLumixState();
  const comunicados = mockService.getComunicados();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Bienvenida, {user.nombre}</Text>
            <Text style={styles.role}>Portal Apoderado · Colegio Fénix</Text>
          </View>
          <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>

        {/* Ficha Pupilo */}
        <View style={styles.pupilCard}>
          <Text style={styles.pupilTag}>PUPILO ASIGNADO</Text>
          <Text style={styles.pupilName}>{user.pupiloNombre || 'Lucas Tapia González'}</Text>
          <Text style={styles.pupilCourse}>{user.pupiloCurso || '1° Medio A'} · Racha de {petState.streakDays} días</Text>
        </View>

        {/* Estado Mascota Lumix */}
        <View style={styles.petCard}>
          <Text style={styles.petTitle}>Mascota Lumix del Pupilo</Text>
          <Text style={styles.petSub}>Nivel {petState.level} · {petState.title}</Text>

          <View style={styles.petWrapper}>
            <LumixPet
              energy={petState.energy}
              happiness={petState.happiness}
              level={petState.level}
              equippedItem={petState.equippedItem}
              onAction={() => {}}
            />
          </View>

          <View style={styles.metricsBox}>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>⚡ Nivel de Energía:</Text>
              <Text style={styles.metricVal}>{petState.energy}%</Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${petState.energy}%`, backgroundColor: '#10B981' }]} />
            </View>

            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>💖 Ánimo Reportado:</Text>
              <Text style={styles.metricVal}>{petState.happiness}%</Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${petState.happiness}%`, backgroundColor: '#F43F5E' }]} />
            </View>
          </View>

          <Text style={styles.privacyNote}>
            🛡️ Resguardo de Privacidad (Ley N° 21.430): Visualizas el estado de salud general sin invadir las notas privadas del menor.
          </Text>
        </View>

        {/* Cápsula de Crianza */}
        <View style={styles.capsuleCard}>
          <Text style={styles.capsuleTag}>📖 CÁPSULA DE CRIANZA RESPETUOSA</Text>
          <Text style={styles.capsuleTitle}>¿Cómo acompañar a un adolescente en época de pruebas?</Text>
          <Text style={styles.capsuleText}>
            1. Valida el esfuerzo, no solo la calificación.{'\n'}
            2. Fomenta pausas reales de 10 minutos cada 45 minutos de estudio.
          </Text>
        </View>

        {/* Comunicados */}
        <View style={styles.comunicadosCard}>
          <Text style={styles.comunicadosTitle}>📢 Comunicados para Apoderados</Text>
          {comunicados.map((c) => (
            <View key={c.id} style={styles.comunicadoItem}>
              <Text style={styles.comunicadoDate}>{c.emisor} · {c.fecha}</Text>
              <Text style={styles.comunicadoItemTitle}>{c.titulo}</Text>
              <Text style={styles.comunicadoText}>{c.mensaje}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  welcome: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  role: { fontSize: 11, color: '#64748B' },
  logoutBtn: { backgroundColor: '#E2E8F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  logoutText: { fontSize: 11, fontWeight: '700', color: '#475569' },
  pupilCard: { backgroundColor: '#1E3A8A', borderRadius: 20, padding: 16, marginBottom: 14 },
  pupilTag: { fontSize: 9, fontWeight: '800', color: '#93C5FD', letterSpacing: 0.8 },
  pupilName: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  pupilCourse: { fontSize: 11, color: '#DBEAFE', marginTop: 2 },
  petCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  petTitle: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  petSub: { fontSize: 11, color: '#6366F1', fontWeight: '700', marginTop: 2 },
  petWrapper: { alignItems: 'center', marginVertical: 8 },
  metricsBox: { marginTop: 8 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  metricLabel: { fontSize: 11, fontWeight: '700', color: '#334155' },
  metricVal: { fontSize: 11, fontWeight: '800', color: '#0F172A' },
  barTrack: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, marginBottom: 10, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  privacyNote: { fontSize: 10, color: '#64748B', lineHeight: 14, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, marginTop: 4 },
  capsuleCard: { backgroundColor: '#FFFBEB', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#FDE68A' },
  capsuleTag: { fontSize: 9, fontWeight: '800', color: '#92400E', letterSpacing: 0.8, marginBottom: 4 },
  capsuleTitle: { fontSize: 12, fontWeight: '800', color: '#78350F', marginBottom: 6 },
  capsuleText: { fontSize: 11, color: '#92400E', lineHeight: 16 },
  comunicadosCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  comunicadosTitle: { fontSize: 13, fontWeight: '800', color: '#1E293B', marginBottom: 10 },
  comunicadoItem: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 8, marginBottom: 8 },
  comunicadoDate: { fontSize: 9, color: '#6366F1', fontWeight: '700' },
  comunicadoItemTitle: { fontSize: 11, fontWeight: '700', color: '#1E293B', marginTop: 2 },
  comunicadoText: { fontSize: 10, color: '#64748B', marginTop: 2 },
});
