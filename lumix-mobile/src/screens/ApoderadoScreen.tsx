/**
 * [FRONT-END MÓVIL - Expo/React Native]
 * Ruta: lumix-mobile/src/screens/ApoderadoScreen.tsx
 * Versión: Expo SDK 57
 *
 * Pantalla de Apoderado / Tutor Legal en React Native:
 * - 100% optimizada para pantallas de smartphone (Android / iOS)
 * - Ficha del pupilo y estado general de la mascota Lumix
 * - Resguardo de privacidad según Ley N° 21.430
 * - Cápsulas de crianza respetuosa y comunicados oficiales unidireccionales
 */

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { mockService } from '../services/mockService';
import { LumixPet } from '../components/LumixPet';

export default function ApoderadoScreen({ navigation, onLogout }: any) {
  const petState = mockService.getLumixState();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Apoderado */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Portal Apoderado</Text>
            <Text style={styles.subtitle}>Colegio Fénix · Convivencia</Text>
          </View>
          {onLogout && (
            <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
              <Text style={styles.logoutText}>Salir</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Ficha Pupilo */}
        <View style={styles.pupilCard}>
          <Text style={styles.pupilBadge}>PUPILO ASIGNADO</Text>
          <Text style={styles.pupilName}>Lucas Tapia González</Text>
          <Text style={styles.pupilCourse}>1° Medio A · Racha de {petState.streakDays} días</Text>
        </View>

        {/* Estado Mascota Lumix */}
        <View style={styles.petCard}>
          <Text style={styles.sectionTitle}>Lumix de tu Pupilo</Text>
          <Text style={styles.petLevel}>Nivel {petState.level} · {petState.title}</Text>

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
              <Text style={styles.metricLabel}>Energía & Autocuidado</Text>
              <Text style={styles.metricVal}>{petState.energy}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${petState.energy}%`, backgroundColor: '#10B981' }]} />
            </View>

            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Ánimo Reportado</Text>
              <Text style={styles.metricVal}>{petState.happiness}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${petState.happiness}%`, backgroundColor: '#F43F5E' }]} />
            </View>
          </View>

          <Text style={styles.privacyNote}>
            🛡️ Resguardo de Privacidad (Ley N° 21.430): Se visualiza el bienestar general sin divulgar reflexiones íntimas.
          </Text>
        </View>

        {/* Cápsula de Crianza Respetuosa */}
        <View style={styles.capsuleCard}>
          <Text style={styles.capsuleHeader}>📖 CÁPSULA DE CRIANZA DEL MES</Text>
          <Text style={styles.capsuleTitle}>¿Cómo acompañar a un adolescente en época de pruebas?</Text>
          <Text style={styles.capsuleBody}>
            1. Valida el esfuerzo, no solo la calificación.{'\n'}
            2. Fomenta pausas reales de descanso cada 45 minutos.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  subtitle: { fontSize: 11, color: '#64748B' },
  logoutBtn: { backgroundColor: '#E2E8F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  logoutText: { fontSize: 11, fontWeight: '700', color: '#475569' },
  pupilCard: { backgroundColor: '#4338CA', borderRadius: 20, padding: 16, marginBottom: 14 },
  pupilBadge: { fontSize: 9, fontWeight: '800', color: '#C7D2FE', letterSpacing: 0.8 },
  pupilName: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  pupilCourse: { fontSize: 11, color: '#E0E7FF', marginTop: 2 },
  petCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  petLevel: { fontSize: 10, color: '#6366F1', fontWeight: '700', marginTop: 2 },
  petWrapper: { alignItems: 'center', marginVertical: 8 },
  metricsBox: { marginTop: 8 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  metricLabel: { fontSize: 11, fontWeight: '600', color: '#475569' },
  metricVal: { fontSize: 11, fontWeight: '700', color: '#0F172A' },
  progressBar: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, marginBottom: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  privacyNote: { fontSize: 10, color: '#64748B', lineHeight: 14, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, marginTop: 4 },
  capsuleCard: { backgroundColor: '#FFFBEB', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#FDE68A' },
  capsuleHeader: { fontSize: 9, fontWeight: '800', color: '#92400E', letterSpacing: 0.8, marginBottom: 4 },
  capsuleTitle: { fontSize: 12, fontWeight: '800', color: '#78350F', marginBottom: 6 },
  capsuleBody: { fontSize: 11, color: '#92400E', lineHeight: 16 },
});
