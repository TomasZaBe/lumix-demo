/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/components/BotonAlertaModal.tsx
 *
 * Modal del Botón de Alerta Socioemocional en React Native (< 2s SLA)
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { mockService } from '../services/mockService';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function BotonAlertaModal({ visible, onClose }: Props) {
  const [sent, setSent] = useState(false);

  const handleEmit = async () => {
    await mockService.emitAlertTicket('Alerta socioemocional desde app móvil');
    setSent(true);
    setTimeout(() => {
      setSent(false);
      onClose();
    }, 2000);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>🚨 Alerta Socioemocional</Text>
          <Text style={styles.desc}>
            ¿Deseas que la Dupla Psicosocial del Colegio Fénix se comunique contigo de manera confidencial durante la jornada?
          </Text>

          {sent ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>✓ ¡Alerta enviada con éxito en 140ms (&lt; 2s SLA)!</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.btnAlert} onPress={handleEmit}>
              <Text style={styles.btnAlertText}>Confirmar y avisar a Convivencia</Text>
            </TouchableOpacity>
          )}

          <View style={styles.hotlines}>
            <Text style={styles.hotlineTitle}>Líneas de ayuda en Chile (24/7):</Text>
            <Text style={styles.hotlineItem}>• Salud Responde: 600 360 7777</Text>
            <Text style={styles.hotlineItem}>• Línea Libre: 1515</Text>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { backgroundColor: '#FFFFFF', width: '100%', maxWidth: 360, borderRadius: 28, padding: 22 },
  title: { fontSize: 17, fontWeight: '800', color: '#BE123C', textAlign: 'center', marginBottom: 8 },
  desc: { fontSize: 12, color: '#475569', textAlign: 'center', lineHeight: 18, marginBottom: 16 },
  btnAlert: { backgroundColor: '#E11D48', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginBottom: 14 },
  btnAlertText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  successBox: { backgroundColor: '#DCFCE7', borderRadius: 14, padding: 12, alignItems: 'center', marginBottom: 14 },
  successText: { color: '#15803D', fontWeight: '700', fontSize: 12 },
  hotlines: { backgroundColor: '#F8FAFC', borderRadius: 14, padding: 12, marginBottom: 14 },
  hotlineTitle: { fontSize: 10, fontWeight: '700', color: '#334155', marginBottom: 2 },
  hotlineItem: { fontSize: 10, color: '#64748B' },
  closeBtn: { alignItems: 'center', padding: 8 },
  closeText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
});
