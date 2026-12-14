/**
 * Ventana inferior (bottom sheet) que comparten todos los módulos de la app:
 * encabezado con ícono, título y botón cerrar; el botón "atrás" de Android también la cierra.
 */

import React from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  icon: string;
  iconBg: string;
  title: string;
  subtitle: string;
  headerRight?: React.ReactNode;
  // scroll=false cuando el contenido maneja su propio scroll (por ejemplo, el chat)
  scroll?: boolean;
  fullHeight?: boolean;
  children: React.ReactNode;
}

export function Sheet({
  visible,
  onClose,
  icon,
  iconBg,
  title,
  subtitle,
  headerRight,
  scroll = true,
  fullHeight = false,
  children,
}: SheetProps) {
  const insets = useSafeAreaInsets();
  // Alto en píxeles (no en %) para que se comporte igual en Android, iOS y web
  const { height: altoPantalla } = useWindowDimensions();
  const altoMaximo = Math.round((altoPantalla - insets.top) * 0.92);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <TouchableOpacity style={styles.backdropTouch} activeOpacity={1} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            fullHeight ? { height: altoMaximo } : { maxHeight: altoMaximo },
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
                <Text style={styles.icon}>{icon}</Text>
              </View>
              <View style={{ flexShrink: 1 }}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              {headerRight}
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Cerrar">
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
          {scroll ? (
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          ) : (
            // Con altura fija (fullHeight) el contenido ocupa el resto; sin ella se ajusta a su propio alto.
            // flex: 1 sin altura fija deja el contenido en 0 px en Android (en la web no se nota).
            <View style={fullHeight ? { flex: 1 } : { flexShrink: 1 }}>{children}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  backdropTouch: { flex: 1 },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 18 },
  title: { fontSize: 16, fontWeight: '800', color: colors.slate800 },
  subtitle: { fontSize: 11, color: colors.slate500 },
  closeBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.slate100 },
  closeText: { fontSize: 14, color: colors.slate500, fontWeight: '700' },
  body: { padding: 20, gap: 14 },
});
