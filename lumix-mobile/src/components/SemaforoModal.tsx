/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/components/SemaforoModal.tsx
 *
 * Modal de Semáforo Emocional Diario en React Native (< 45s SLA)
 */

import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { mockService } from '../services/mockService';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function SemaforoModal({ visible, onClose, onSaved }: Props) {
  const handleSelect = (nivel: 'verde' | 'amarillo' | 'rojo', sub: string) => {
    mockService.registerSemaforo(nivel, sub);
    onSaved();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>¿Cómo sientes tu ánimo hoy?</Text>
          <Text style={styles.sub}>Check-in escolar diario (&lt; 45 segundos)</Text>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' }]}
            onPress={() => handleSelect('verde', 'Bienestar y calma')}
          >
            <Text style={styles.btnText}>🟢 Verde · Tranquilo o Feliz</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#FEF3C7', borderColor: '#FDE047' }]}
            onPress={() => handleSelect('amarillo', 'Cansancio o pruebas')}
          >
            <Text style={styles.btnText}>🟡 Amarillo · Cansado o Inquieto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#FFE4E6', borderColor: '#FDA4AF' }]}
            onPress={() => handleSelect('rojo', 'Abrumado')}
          >
            <Text style={styles.btnText}>🔴 Rojo · Triste o Abrumado</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  title: { fontSize: 17, fontWeight: '800', color: '#1E293B', textAlign: 'center' },
  sub: { fontSize: 12, color: '#64748B', textAlign: 'center', marginBottom: 16 },
  btn: { padding: 16, borderRadius: 16, borderWidth: 1.5, marginBottom: 10 },
  btnText: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  closeBtn: { padding: 12, alignItems: 'center' },
  closeText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
});
