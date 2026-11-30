/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/ComunicadosModal.tsx
 *
 * Comunicados oficiales UNIDIRECCIONALES (colegio → estudiante/apoderado).
 * No hay chat abierto entre estudiantes: así se previene el ciberacoso.
 */

import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Sheet } from './Sheet';
import { mockService, Comunicado } from '../services/mockService';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onRead: () => void;
}

const ESTILO_TIPO: Record<Comunicado['tipo'], { etiqueta: string; bg: string; color: string }> = {
  convivencia: { etiqueta: 'Convivencia', bg: colors.rose50, color: colors.rose700 },
  curso: { etiqueta: 'Curso', bg: colors.indigo50, color: colors.indigo700 },
  general: { etiqueta: 'Institucional', bg: colors.slate100, color: colors.slate700 },
  urgente: { etiqueta: 'Urgente', bg: colors.amber100, color: colors.amber900 },
};

export default function ComunicadosModal({ visible, onClose, onRead }: Props) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const comunicados = mockService.getComunicados();

  const abrir = (id: string) => {
    setAbierto(abierto === id ? null : id);
    mockService.markComunicadoAsRead(id);
    onRead();
  };

  return (
    <Sheet visible={visible} onClose={onClose} icon="🔔" iconBg={colors.indigo100} title="Comunicados" subtitle="Canal oficial unidireccional del colegio">
      <Text style={styles.note}>🛡️ Solo el colegio puede enviar mensajes aquí. No hay chat entre estudiantes.</Text>
      {comunicados.map((c) => {
        const tipo = ESTILO_TIPO[c.tipo];
        const expandido = abierto === c.id;
        return (
          <TouchableOpacity key={c.id} style={[styles.card, !c.leido && styles.cardNoLeido]} onPress={() => abrir(c.id)} activeOpacity={0.8}>
            <View style={styles.rowBetween}>
              <Text style={[styles.tag, { backgroundColor: tipo.bg, color: tipo.color }]}>{tipo.etiqueta}</Text>
              <Text style={styles.fecha}>
                {!c.leido && '● '}
                {c.fecha}
              </Text>
            </View>
            <Text style={styles.titulo}>{c.titulo}</Text>
            <Text style={styles.emisor}>
              {c.emisor} · {c.cargo}
            </Text>
            <Text style={styles.mensaje} numberOfLines={expandido ? undefined : 2}>
              {c.mensaje}
            </Text>
          </TouchableOpacity>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 11, color: colors.slate600, backgroundColor: colors.slate50, padding: 10, borderRadius: 12, overflow: 'hidden' },
  card: { padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.slate200, backgroundColor: colors.white, gap: 4 },
  cardNoLeido: { borderColor: colors.indigo500, backgroundColor: colors.indigo50 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  fecha: { fontSize: 10, color: colors.indigo600, fontWeight: '700' },
  titulo: { fontSize: 14, fontWeight: '800', color: colors.slate800, marginTop: 2 },
  emisor: { fontSize: 11, color: colors.slate500 },
  mensaje: { fontSize: 12, color: colors.slate700, lineHeight: 17, marginTop: 2 },
});
