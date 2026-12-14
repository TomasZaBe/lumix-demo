/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/screens/ApoderadoHomeScreen.tsx
 *
 * Pantalla del Apoderado:
 * - Estado general de la mascota de SU pupilo (energía, ánimo, racha)
 * - Resguardo de privacidad (Ley N° 21.430): no muestra el semáforo ni las notas privadas del estudiante
 * - Cápsula de crianza y comunicados oficiales
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockService } from '../services/mockService';
import { MobileUser } from '../services/authService';
import { LumixPet } from '../components/LumixPet';
import { ProgressBar } from '../components/ProgressBar';
import { colors } from '../theme';

interface Props {
  user: MobileUser;
  onLogout: () => void;
}

export default function ApoderadoHomeScreen({ user, onLogout }: Props) {
  // mockService ya tiene activo al pupilo de este apoderado (ver App.tsx)
  const pupilo = mockService.getStudent();
  const pet = mockService.getLumixState();
  const [comunicados, setComunicados] = useState(mockService.getComunicados());
  useEffect(() => {
    mockService.cargarComunicados().then(setComunicados).catch(() => undefined);
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.appBar}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.nombre.charAt(0)}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>
              {user.nombre}
            </Text>
            <Text style={styles.userSub}>Apoderado/a · Colegio Fénix</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onLogout} style={styles.logout}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.pupilCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.pupilTag}>FICHA DEL PUPILO</Text>
            <Text style={styles.pupilStreak}>🔥 {pet.streakDays} días seguidos</Text>
          </View>
          <Text style={styles.pupilName}>{pupilo.nombre}</Text>
          <Text style={styles.pupilCourse}>
            {pupilo.curso} · RUT: {pupilo.rut}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🦛 Mascota Lumix de {pupilo.nombre.split(' ')[0]}</Text>
          <Text style={styles.cardSub}>
            {pet.title} · Nivel {pet.level}
          </Text>
          <LumixPet energy={pet.energy} happiness={pet.happiness} equippedItem={pet.equippedItem} size={150} />
          <View style={{ gap: 10, marginTop: 8 }}>
            <ProgressBar label="⚡ Energía & Autocuidado" value={`${pet.energy}%`} percent={pet.energy} color={colors.emerald500} labelColor={colors.emerald700} />
            <ProgressBar label="💖 Ánimo Reportado" value={`${pet.happiness}%`} percent={pet.happiness} color={colors.rose500} labelColor={colors.rose600} />
          </View>
          <Text style={styles.privacy}>
            🛡️ Resguardo de privacidad (Ley N° 21.430): se comparte el estado general de Lumix sin divulgar reflexiones íntimas
            ni notas privadas del estudiante.
          </Text>
        </View>

        <View style={styles.capsule}>
          <Text style={styles.capsuleTag}>📖 CÁPSULA DE CRIANZA DEL MES · DUPLA PSICOSOCIAL</Text>
          <Text style={styles.capsuleTitle}>¿Cómo acompañar a un adolescente en época de pruebas?</Text>
          <Text style={styles.capsuleText}>
            1. Valida el esfuerzo, no solo la nota: en lugar de "¿cuánto te sacaste?", prueba con "¿cómo te sentiste preparando la
            materia?".{'\n'}
            2. Fomenta pausas reales: estudiar más de 2 horas sin descanso satura la atención. Invítalo a una pausa activa de 10
            minutos para tomar agua.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📢 Comunicados para Apoderados</Text>
          <Text style={styles.cardSub}>Canal unidireccional oficial</Text>
          {comunicados.map((c) => (
            <View key={c.id} style={styles.comunicado}>
              <Text style={styles.comunicadoMeta}>
                {c.emisor} · {c.fecha}
              </Text>
              <Text style={styles.comunicadoTitle}>{c.titulo}</Text>
              <Text style={styles.comunicadoText}>{c.mensaje}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate100 },
  appBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.slate200 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  userName: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  userSub: { fontSize: 11, color: '#1D4ED8', fontWeight: '600' },
  logout: { backgroundColor: colors.slate100, borderWidth: 1, borderColor: colors.slate200, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  logoutText: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pupilCard: { backgroundColor: '#1E3A8A', borderRadius: 24, padding: 16, gap: 4 },
  pupilTag: { fontSize: 10, fontWeight: '800', color: '#BFDBFE', letterSpacing: 0.8 },
  pupilStreak: { fontSize: 11, fontWeight: '800', color: '#FCD34D' },
  pupilName: { fontSize: 18, fontWeight: '800', color: colors.white, marginTop: 4 },
  pupilCourse: { fontSize: 12, color: '#DBEAFE' },
  card: { backgroundColor: colors.white, borderRadius: 24, padding: 16, borderWidth: 1, borderColor: colors.slate200, gap: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  cardSub: { fontSize: 11, color: colors.indigo500, fontWeight: '700', marginBottom: 4 },
  privacy: { fontSize: 11, color: colors.slate500, lineHeight: 16, backgroundColor: colors.slate50, padding: 10, borderRadius: 12, marginTop: 10, overflow: 'hidden' },
  capsule: { backgroundColor: colors.amber50, borderRadius: 24, padding: 16, borderWidth: 1, borderColor: colors.amber200, gap: 6 },
  capsuleTag: { fontSize: 10, fontWeight: '800', color: colors.amber700, letterSpacing: 0.6 },
  capsuleTitle: { fontSize: 13, fontWeight: '800', color: colors.amber900 },
  capsuleText: { fontSize: 12, color: colors.amber900, lineHeight: 18 },
  comunicado: { borderTopWidth: 1, borderTopColor: colors.slate100, paddingTop: 10, marginTop: 6 },
  comunicadoMeta: { fontSize: 10, color: colors.indigo600, fontWeight: '700' },
  comunicadoTitle: { fontSize: 13, fontWeight: '800', color: colors.slate800, marginTop: 2 },
  comunicadoText: { fontSize: 12, color: colors.slate600, marginTop: 2, lineHeight: 17 },
});
