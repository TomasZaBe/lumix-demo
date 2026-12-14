/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/TiendaModal.tsx
 *
 * Tienda de accesorios para Lumix. Las monedas se ganan cuidando la mascota y con el semáforo diario;
 * no se pueden comprar con dinero real.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Sheet } from './Sheet';
import { mockService, LumixState } from '../services/mockService';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onStateChange: (state: LumixState) => void;
}

export default function TiendaModal({ visible, onClose, onStateChange }: Props) {
  const [mensaje, setMensaje] = useState<string | null>(null);
  // Fuerza un nuevo render después de comprar o equipar
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (visible) setMensaje(null);
  }, [visible]);

  // Se leen en cada render para mostrar la tienda y monedas del estudiante activo
  const items = mockService.getStoreItems();
  const coins = mockService.getLumixState().coins;

  const accion = (itemId: string) => {
    const res = mockService.buyOrEquipItem(itemId);
    setMensaje(res.message);
    setVersion((v) => v + 1);
    onStateChange(res.state);
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      icon="🛍️"
      iconBg={colors.amber100}
      title="Tienda Lumix"
      subtitle="Accesorios para tu mascota"
      headerRight={<Text style={styles.coins}>🪙 {coins}</Text>}
    >
      <Text style={styles.note}>Las monedas Lumix se ganan cuidando a tu mascota. No se compran con dinero real.</Text>
      {mensaje && <Text style={styles.toast}>{mensaje}</Text>}

      {items.map((item) => {
        const puedeComprar = item.desbloqueado || coins >= item.precio;
        return (
          <View key={item.id} style={[styles.item, item.equipado && styles.itemEquipado]}>
            <Text style={styles.icon}>{item.icono}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                {item.nombre} {item.equipado && <Text style={styles.equipadoTag}> EQUIPADO</Text>}
              </Text>
              <Text style={styles.desc}>{item.descripcion}</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.btn,
                item.desbloqueado
                  ? item.equipado
                    ? { backgroundColor: colors.slate100 }
                    : { backgroundColor: colors.indigo600 }
                  : puedeComprar
                  ? { backgroundColor: colors.amber500 }
                  : { backgroundColor: colors.slate200 },
              ]}
              onPress={() => accion(item.id)}
              disabled={!puedeComprar}
            >
              <Text style={[styles.btnText, item.equipado && { color: colors.slate700 }, !puedeComprar && { color: colors.slate400 }]}>
                {item.desbloqueado ? (item.equipado ? 'Quitar' : 'Equipar') : `🪙 ${item.precio}`}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  coins: { fontSize: 12, fontWeight: '800', color: colors.amber900, backgroundColor: colors.amber50, borderWidth: 1, borderColor: colors.amber200, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  note: { fontSize: 11, color: colors.amber900, backgroundColor: colors.amber50, padding: 10, borderRadius: 12, overflow: 'hidden' },
  toast: { fontSize: 12, fontWeight: '700', color: colors.white, backgroundColor: colors.indigo600, padding: 10, borderRadius: 12, textAlign: 'center', overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.slate200, backgroundColor: colors.white },
  itemEquipado: { borderColor: colors.indigo500, backgroundColor: colors.indigo50 },
  icon: { fontSize: 30, width: 44, textAlign: 'center' },
  name: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  equipadoTag: { fontSize: 9, fontWeight: '800', color: colors.indigo600 },
  desc: { fontSize: 11, color: colors.slate500, marginTop: 2, lineHeight: 15 },
  btn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, minWidth: 74, alignItems: 'center' },
  btnText: { fontSize: 12, fontWeight: '800', color: colors.white },
});
