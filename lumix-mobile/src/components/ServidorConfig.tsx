/**
 * Ajuste de la dirección del servidor Lumix, en la pantalla de login.
 * En el APK la app no sabe dónde está el computador con el servidor: la IP cambia según la red Wi-Fi.
 * Aquí se escribe (por ejemplo 192.168.1.50) y se prueba la conexión.
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { apiBaseUrl, guardarServidor, probarServidor } from '../config';
import { colors } from '../theme';

export function ServidorConfig() {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const [actual, setActual] = useState(apiBaseUrl());
  const [estado, setEstado] = useState<'idle' | 'probando' | 'ok' | 'error'>('idle');

  const probar = async () => {
    setEstado('probando');
    setEstado((await probarServidor()) ? 'ok' : 'error');
  };

  const guardarYProbar = async () => {
    await guardarServidor(texto);
    setActual(apiBaseUrl());
    await probar();
  };

  return (
    <View style={styles.box}>
      <TouchableOpacity
        onPress={() => {
          setAbierto(!abierto);
          setEstado('idle');
        }}
      >
        <Text style={styles.resumen}>
          ⚙️ Servidor: {actual.replace(/^https?:\/\//, '')} · <Text style={styles.link}>{abierto ? 'Cerrar' : 'Cambiar'}</Text>
        </Text>
      </TouchableOpacity>

      {abierto && (
        <View style={styles.panel}>
          <Text style={styles.ayuda}>
            Escribe la IP del computador que corre el servidor (en Windows: comando ipconfig, "Dirección IPv4"). Celular y
            computador deben estar en la misma red Wi-Fi. Déjalo vacío para usar la dirección automática.
          </Text>
          <TextInput
            style={styles.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Ej: 192.168.1.50"
            placeholderTextColor={colors.indigo200}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.btn} onPress={guardarYProbar}>
              <Text style={styles.btnText}>Guardar y probar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnSecundario]} onPress={probar}>
              <Text style={styles.btnText}>Probar actual</Text>
            </TouchableOpacity>
          </View>
          {estado === 'probando' && <ActivityIndicator color={colors.white} />}
          {estado === 'ok' && <Text style={styles.ok}>✅ Conectado: el chat y las alertas funcionan.</Text>}
          {estado === 'error' && (
            <Text style={styles.error}>❌ No responde. Revisa la IP, que el servidor esté corriendo (npm run dev) y que estén en la misma Wi-Fi.</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 12, width: '100%', maxWidth: 380, alignItems: 'center' },
  resumen: { fontSize: 11, color: colors.indigo200, textAlign: 'center' },
  link: { fontWeight: '800', color: colors.white, textDecorationLine: 'underline' },
  panel: { marginTop: 10, width: '100%', gap: 8, backgroundColor: colors.indigo900, borderRadius: 18, padding: 14 },
  ayuda: { fontSize: 11, color: colors.indigo200, lineHeight: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.white, borderWidth: 1, borderColor: colors.indigo500 },
  row: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, backgroundColor: colors.indigo500, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  btnSecundario: { backgroundColor: 'rgba(255,255,255,0.15)' },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  ok: { fontSize: 12, color: colors.emerald200, fontWeight: '700' },
  error: { fontSize: 12, color: colors.rose200, fontWeight: '700', lineHeight: 17 },
});
