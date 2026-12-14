/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/BotonAlertaModal.tsx
 *
 * Botón de Alerta Socioemocional: "Necesito hablar con alguien"
 * - Envía un ticket a la Dupla Psicosocial: a Supabase (tabla tickets_alerta, llega a la consola por Realtime)
 *   o, sin Supabase configurado, al servidor de la demo (POST /api/tickets en server.ts)
 * - Si el envío falla, lo dice claramente y muestra las líneas de ayuda: nunca finge que la alerta llegó
 * - Líneas de ayuda gratuitas de Chile, con llamada directa desde el celular
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ActivityIndicator, Linking } from 'react-native';
import { Sheet } from './Sheet';
import { mockService, LINEAS_EMERGENCIA_CHILE, AlertTicket } from '../services/mockService';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const MOTIVOS = [
  'Crisis de angustia o desborde emocional',
  'Me siento solo / problemas con compañeros',
  'Sobrecarga extrema por estudios y pruebas',
  'Situación difícil o dolorosa en el hogar',
  'Solo necesito hablar con un profesional',
];

export default function BotonAlertaModal({ visible, onClose }: Props) {
  const [motivo, setMotivo] = useState('Solo necesito hablar con un profesional');
  const [detalles, setDetalles] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [ticket, setTicket] = useState<AlertTicket | null>(null);
  const [error, setError] = useState(false);
  const [verLineas, setVerLineas] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setMotivo('Solo necesito hablar con un profesional');
    setDetalles('');
    setTicket(null);
    setError(false);
    setVerLineas(false);
  }, [visible]);

  const enviar = async () => {
    setEnviando(true);
    setError(false);
    const motivoCompleto = detalles.trim() ? `${motivo} — "${detalles.trim()}"` : motivo;
    try {
      setTicket(await mockService.emitAlertTicket(motivoCompleto));
    } catch {
      setError(true);
      setVerLineas(true);
    } finally {
      setEnviando(false);
    }
  };

  const lineas = (
    <View style={styles.lineas}>
      {LINEAS_EMERGENCIA_CHILE.map((l) => (
        <TouchableOpacity key={l.numero} style={styles.linea} onPress={() => Linking.openURL(`tel:${l.numero.replace(/\s/g, '')}`)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.lineaNombre}>{l.nombre}</Text>
            <Text style={styles.lineaDesc}>{l.descripcion}</Text>
          </View>
          <Text style={styles.lineaNumero}>📞 {l.numero}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <Sheet visible={visible} onClose={onClose} icon="🛡️" iconBg={colors.rose100} title="Alerta Socioemocional" subtitle="Colegio Fénix · Convivencia Escolar">
      {ticket ? (
        <View style={styles.success}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={styles.successTitle}>¡Tu solicitud fue enviada!</Text>
          <Text style={styles.successText}>
            La Dupla Psicosocial del Colegio Fénix recibió tu alerta (folio <Text style={styles.folio}>{ticket.id}</Text>). Se
            coordinará una atención confidencial durante la jornada.
          </Text>
          <View style={styles.ticketBox}>
            <Row label="Estudiante" value={ticket.estudianteNombre} />
            <Row label="Curso" value={ticket.curso} />
            <Row label="Prioridad" value={ticket.prioridad} valueColor={colors.rose600} />
          </View>
          <TouchableOpacity style={styles.darkBtn} onPress={onClose}>
            <Text style={styles.darkBtnText}>Entendido, volver a Lumix</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.intro}>
            <Text style={styles.introTitle}>💗 No estás solo, estamos contigo</Text>
            <Text style={styles.introText}>
              Este botón conecta directamente con la Dupla Psicosocial del Colegio Fénix. Es seguro, confidencial y sin juicios.
            </Text>
          </View>

          <Text style={styles.label}>¿Qué motivo describe mejor cómo te sientes?</Text>
          <View style={{ gap: 6 }}>
            {MOTIVOS.map((m) => (
              <TouchableOpacity key={m} style={[styles.motivo, motivo === m && styles.motivoActivo]} onPress={() => setMotivo(m)}>
                <Text style={[styles.motivoText, motivo === m && styles.motivoTextActivo]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View>
            <Text style={styles.label}>Detalle adicional (opcional):</Text>
            <TextInput
              style={styles.input}
              value={detalles}
              onChangeText={setDetalles}
              placeholder="Si deseas agregar algún detalle para el equipo psicosocial..."
              placeholderTextColor={colors.slate400}
              maxLength={200}
              multiline
            />
          </View>

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>No pudimos enviar tu alerta</Text>
              <Text style={styles.errorText}>
                Revisa tu conexión e inténtalo de nuevo. Si necesitas ayuda ahora, acércate a un adulto del colegio o llama
                a una de las líneas gratuitas de abajo.
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.alertBtn} onPress={enviar} disabled={enviando}>
            {enviando ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.alertBtnText}>{error ? 'Reintentar envío' : 'Confirmar: "Necesito hablar con alguien"'}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.rowBetween} onPress={() => setVerLineas(!verLineas)}>
            <Text style={styles.lineasToggle}>📞 Líneas de ayuda gratuitas en Chile (24/7)</Text>
            <Text style={styles.link}>{verLineas ? 'Ocultar' : 'Ver números'}</Text>
          </TouchableOpacity>
          {verLineas && lineas}
        </>
      )}
    </Sheet>
  );
}

function Row({ label, value, valueColor = colors.slate800 }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.rowLabel}>{label}:</Text>
      <Text style={[styles.rowValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { padding: 14, borderRadius: 18, backgroundColor: colors.rose50, borderWidth: 1, borderColor: colors.rose200 },
  introTitle: { fontSize: 13, fontWeight: '800', color: colors.rose900 },
  introText: { fontSize: 12, color: colors.rose700, marginTop: 4, lineHeight: 17 },
  label: { fontSize: 12, fontWeight: '700', color: colors.slate700, marginBottom: 6 },
  motivo: { padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.slate200, backgroundColor: colors.white },
  motivoActivo: { borderColor: colors.rose500, backgroundColor: colors.rose50 },
  motivoText: { fontSize: 13, color: colors.slate700, fontWeight: '500' },
  motivoTextActivo: { color: colors.rose900, fontWeight: '800' },
  input: { minHeight: 60, borderWidth: 1, borderColor: colors.slate200, borderRadius: 14, padding: 10, fontSize: 13, color: colors.slate900, backgroundColor: colors.slate50, textAlignVertical: 'top' },
  errorBox: { padding: 12, borderRadius: 14, backgroundColor: colors.amber50, borderWidth: 1, borderColor: colors.amber200 },
  errorTitle: { fontSize: 13, fontWeight: '800', color: colors.amber900 },
  errorText: { fontSize: 12, color: colors.amber900, marginTop: 4, lineHeight: 17 },
  alertBtn: { backgroundColor: colors.rose600, borderRadius: 16, paddingVertical: 15, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  alertBtnText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  lineasToggle: { fontSize: 12, fontWeight: '700', color: colors.slate600, flexShrink: 1 },
  link: { fontSize: 12, fontWeight: '700', color: colors.indigo600 },
  lineas: { gap: 8, padding: 12, borderRadius: 16, backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200 },
  linea: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineaNombre: { fontSize: 12, fontWeight: '800', color: colors.slate800 },
  lineaDesc: { fontSize: 11, color: colors.slate500 },
  lineaNumero: { fontSize: 12, fontWeight: '800', color: colors.rose600, backgroundColor: colors.rose50, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  success: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  successEmoji: { fontSize: 44 },
  successTitle: { fontSize: 19, fontWeight: '800', color: colors.slate800 },
  successText: { fontSize: 13, color: colors.slate600, textAlign: 'center', lineHeight: 18 },
  folio: { fontWeight: '800', color: colors.indigo700 },
  ticketBox: { alignSelf: 'stretch', padding: 12, borderRadius: 16, backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200, gap: 4 },
  rowLabel: { fontSize: 12, color: colors.slate400 },
  rowValue: { fontSize: 12, fontWeight: '700' },
  darkBtn: { alignSelf: 'stretch', backgroundColor: colors.slate800, borderRadius: 16, paddingVertical: 13, alignItems: 'center' },
  darkBtnText: { color: colors.white, fontWeight: '800', fontSize: 13 },
});
