/**
 * [FRONT-END MÓVIL - Expo/React Native]
 * Ruta: lumix-mobile/src/screens/LoginScreen.tsx
 * Versión: Expo SDK 57
 *
 * Pantalla de Login en React Native para Estudiantes y Apoderados:
 * - Autenticación por RUT chileno sin requerir correo a menores de edad (Ley N° 21.430)
 * - Padrón escolar oficial del Colegio Fénix
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { authService } from '../services/authService';

export default function LoginScreen({ navigation, onLogin }: any) {
  const [tab, setTab] = useState<'estudiante' | 'apoderado'>('estudiante');
  const [rut, setRut] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (customRut?: string, customSecret?: string, customTab?: 'estudiante' | 'apoderado') => {
    const targetRut = customRut || rut;
    const targetSecret = customSecret || secret;
    const targetTab = customTab || tab;

    if (!targetRut.trim()) {
      setError('Por favor, ingresa tu RUT.');
      return;
    }

    const res = authService.loginMobile(targetRut, targetSecret, targetTab);
    if (res.success && res.user) {
      if (onLogin) onLogin(res.user);
      if (navigation) {
        navigation.replace(res.user.rol === 'estudiante' ? 'HomeEstudiante' : 'HomeApoderado');
      }
    } else {
      setError(res.error || 'Credenciales incorrectas.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Logo y Encabezado */}
          <View style={styles.header}>
            <View style={styles.mascotBadge}>
              <Text style={styles.mascotEmoji}>🦛</Text>
            </View>
            <Text style={styles.title}>Lumix Convivencia</Text>
            <Text style={styles.subtitle}>Colegio Fénix · App Móvil</Text>

            {/* Selector Estudiante / Apoderado */}
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tabBtn, tab === 'estudiante' && styles.tabBtnActive]}
                onPress={() => {
                  setTab('estudiante');
                  setError(null);
                }}
              >
                <Text style={[styles.tabText, tab === 'estudiante' && styles.tabTextActive]}>
                  Estudiante
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabBtn, tab === 'apoderado' && styles.tabBtnActive]}
                onPress={() => {
                  setTab('apoderado');
                  setError(null);
                }}
              >
                <Text style={[styles.tabText, tab === 'apoderado' && styles.tabTextActive]}>
                  Apoderado
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Formulario */}
          <View style={styles.card}>
            <Text style={styles.inputLabel}>
              {tab === 'estudiante' ? 'RUT del Estudiante:' : 'RUT del Apoderado:'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: 21.849.201-4"
              placeholderTextColor="#94A3B8"
              value={rut}
              onChangeText={setRut}
              autoCapitalize="characters"
            />

            <Text style={styles.inputLabel}>
              {tab === 'estudiante' ? 'PIN de 4 dígitos (Demo: 1234):' : 'Contraseña (Demo: fenix2026):'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={tab === 'estudiante' ? '••••' : '••••••••'}
              placeholderTextColor="#94A3B8"
              secureTextEntry
              value={secret}
              onChangeText={setSecret}
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <TouchableOpacity style={styles.submitBtn} onPress={() => handleLogin()}>
              <Text style={styles.submitBtnText}>Ingresar</Text>
            </TouchableOpacity>

            {/* Accesos Demo */}
            <View style={styles.demoSection}>
              <Text style={styles.demoHeader}>Accesos Demo (1 toque):</Text>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => handleLogin('21.849.201-4', '1234', 'estudiante')}
              >
                <Text style={styles.demoBtnText}>🧑‍🎓 Lucas Tapia (Estudiante 1° Medio A)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => handleLogin('14.821.903-5', 'fenix2026', 'apoderado')}
              >
                <Text style={styles.demoBtnText}>👩‍👦 Marcela González (Apoderada)</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.legalNotice}>
            Resguardo de datos conforme a la Ley N° 19.628 y Ley N° 21.430. Sin correo requerido para menores.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#4338CA' },
  container: { flex: 1 },
  scroll: { padding: 20, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 20 },
  mascotBadge: { width: 70, height: 70, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  mascotEmoji: { fontSize: 36 },
  title: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  subtitle: { fontSize: 12, color: '#C7D2FE', marginTop: 2 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#312E81', borderRadius: 16, padding: 4, marginTop: 16, width: '100%', maxWidth: 300 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#C7D2FE' },
  tabTextActive: { color: '#312E81' },
  card: { backgroundColor: '#FFFFFF', width: '100%', maxWidth: 360, borderRadius: 28, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: '#334155', marginBottom: 4 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: '#0F172A', marginBottom: 12 },
  submitBtn: { backgroundColor: '#4F46E5', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  errorText: { color: '#E11D48', fontSize: 11, fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  demoSection: { marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  demoHeader: { fontSize: 10, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', marginBottom: 6 },
  demoBtn: { backgroundColor: '#EEF2FF', padding: 8, borderRadius: 10, marginBottom: 6 },
  demoBtnText: { fontSize: 11, color: '#3730A3', fontWeight: '600' },
  legalNotice: { fontSize: 10, color: '#C7D2FE', textAlign: 'center', marginTop: 16, lineHeight: 14, maxWidth: 320 },
});
