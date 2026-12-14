/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/screens/LoginScreen.tsx
 *
 * Login por RUT para Estudiantes, Apoderados y Funcionarios (sin pedir correo a menores, Ley N° 21.430).
 * Funcionarios: Dupla Psicosocial (recibe las alertas en vivo) y docentes (resumen anónimo de su curso).
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService, ACCESOS_DEMO, MobileUser, TipoIngreso } from '../services/authService';
import { formatearRut, validarRut, validarClave, RUT_LARGO_MAX, CLAVE_LARGO_MAX } from '../utils/rut';
import { ServidorConfig } from '../components/ServidorConfig';
import { colors } from '../theme';

interface Props {
  onLogin: (user: MobileUser) => void;
}

const TEXTOS: Record<TipoIngreso, { pestana: string; rut: string; clave: string }> = {
  estudiante: { pestana: 'Estudiante', rut: 'RUT del Estudiante:', clave: 'Contraseña (Demo: lumix1234):' },
  apoderado: { pestana: 'Apoderado', rut: 'RUT del Apoderado:', clave: 'Contraseña (Demo: fenix2026):' },
  funcionario: { pestana: 'Funcionario', rut: 'RUT del Funcionario:', clave: 'Contraseña institucional:' },
};

export default function LoginScreen({ onLogin }: Props) {
  const [tipo, setTipo] = useState<TipoIngreso>('estudiante');
  const [rut, setRut] = useState('');
  const [secreto, setSecreto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ingresando, setIngresando] = useState(false);

  const ingresar = async (r = rut, s = secreto, t = tipo) => {
    if (ingresando) return;
    // Validación local antes de enviar nada a Supabase
    const errorDatos = validarRut(r) ?? validarClave(s);
    if (errorDatos) {
      setError(errorDatos);
      return;
    }
    setError(null);
    setIngresando(true);
    const res = await authService.loginMobile(r, s, t);
    setIngresando(false);
    if (res.success) onLogin(res.user);
    else setError(res.error);
  };

  const cambiarTipo = (t: TipoIngreso) => {
    setTipo(t);
    setSecreto('');
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.badge}>
              <Text style={styles.badgeEmoji}>🦛</Text>
            </View>
            <Text style={styles.title}>Lumix Convivencia</Text>
            <Text style={styles.subtitle}>Colegio Fénix · App Móvil</Text>

            <View style={styles.tabs}>
              {(['estudiante', 'apoderado', 'funcionario'] as const).map((t) => (
                <TouchableOpacity key={t} style={[styles.tab, tipo === t && styles.tabActive]} onPress={() => cambiarTipo(t)}>
                  <Text style={[styles.tabText, tipo === t && styles.tabTextActive]} numberOfLines={1}>
                    {TEXTOS[t].pestana}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>{TEXTOS[tipo].rut}</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: 21.849.201-0"
              placeholderTextColor={colors.slate400}
              value={rut}
              onChangeText={(texto) => setRut(formatearRut(texto))}
              maxLength={RUT_LARGO_MAX}
              autoCapitalize="characters"
              autoCorrect={false}
            />

            <Text style={styles.label}>{TEXTOS[tipo].clave}</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.slate400}
              secureTextEntry
              value={secreto}
              onChangeText={setSecreto}
              maxLength={CLAVE_LARGO_MAX}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={() => ingresar()}
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <TouchableOpacity style={[styles.submit, ingresando && { opacity: 0.7 }]} onPress={() => ingresar()} disabled={ingresando}>
              {ingresando ? <ActivityIndicator color={colors.white} /> : <Text style={styles.submitText}>Ingresar a la App</Text>}
            </TouchableOpacity>

            <View style={styles.demo}>
              <Text style={styles.demoHeader}>ACCESOS DEMO (1 TOQUE)</Text>
              {ACCESOS_DEMO.filter((a) => a.tipo === tipo).map((a) => (
                <TouchableOpacity key={a.rut} style={styles.demoBtn} onPress={() => ingresar(a.rut, a.secreto, a.tipo)}>
                  <Text style={styles.demoText}>{a.etiqueta}</Text>
                  <Text style={styles.demoArrow}>Entrar →</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={styles.legal}>
            Resguardo de datos conforme a la Ley N° 19.628 y Ley N° 21.430. Sin correo requerido para menores.
          </Text>

          <ServidorConfig />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.indigo700 },
  scroll: { flexGrow: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 20, width: '100%' },
  badge: { width: 72, height: 72, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  badgeEmoji: { fontSize: 38 },
  title: { fontSize: 24, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 13, color: colors.indigo200, marginTop: 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.indigo900, borderRadius: 16, padding: 4, marginTop: 16, width: '100%', maxWidth: 360 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: colors.white },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.indigo200 },
  tabTextActive: { color: colors.indigo900 },
  card: { backgroundColor: colors.white, width: '100%', maxWidth: 380, borderRadius: 28, padding: 20, elevation: 6 },
  label: { fontSize: 12, fontWeight: '700', color: colors.slate700, marginBottom: 6 },
  input: { backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: colors.slate900, marginBottom: 14 },
  error: { color: colors.rose600, fontSize: 12, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
  submit: { backgroundColor: colors.indigo600, borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  submitText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  demo: { marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.slate100, gap: 6 },
  demoHeader: { fontSize: 10, fontWeight: '800', color: colors.slate500, letterSpacing: 0.6, marginBottom: 2 },
  demoBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.indigo50, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  demoText: { fontSize: 12, color: colors.indigo900, fontWeight: '600', flexShrink: 1 },
  demoArrow: { fontSize: 11, color: colors.indigo600, fontWeight: '800' },
  legal: { fontSize: 11, color: colors.indigo200, textAlign: 'center', marginTop: 16, lineHeight: 15, maxWidth: 320 },
});
