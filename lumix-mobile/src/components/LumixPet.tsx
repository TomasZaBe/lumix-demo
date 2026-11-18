/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/src/components/LumixPet.tsx
 *
 * Componente gráfico vectorial de "Lumix el Hipopótamo" para React Native usando react-native-svg:
 * - Optimizado para rendimiento en smartphones de gama de entrada Android 8.0+ / iOS
 * - Expresiones y accesorios interactivos
 */

import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Svg, { Circle, Ellipse, Path, G, LinearGradient, Stop, Defs } from 'react-native-svg';

interface LumixPetProps {
  energy: number;
  happiness: number;
  level: number;
  equippedItem: string | null;
  onAction?: (action: 'feed' | 'pet' | 'hydrate' | 'breathe') => void;
}

export const LumixPet: React.FC<LumixPetProps> = ({
  energy,
  happiness,
  level,
  equippedItem,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.svgWrapper}>
        <Svg width="180" height="180" viewBox="0 0 240 240">
          <Defs>
            <LinearGradient id="hippoSkin" x1="120" y1="20" x2="120" y2="220">
              <Stop offset="0" stopColor="#818CF8" />
              <Stop offset="0.5" stopColor="#6366F1" />
              <Stop offset="1" stopColor="#4F46E5" />
            </LinearGradient>
            <LinearGradient id="snoutGradient" x1="120" y1="120" x2="120" y2="200">
              <Stop offset="0" stopColor="#A5B4FC" />
              <Stop offset="1" stopColor="#818CF8" />
            </LinearGradient>
          </Defs>

          {/* Orejas */}
          <Ellipse cx="72" cy="74" rx="14" ry="16" fill="url(#hippoSkin)" />
          <Ellipse cx="72" cy="74" rx="7" ry="10" fill="#F472B6" />
          <Ellipse cx="168" cy="74" rx="14" ry="16" fill="url(#hippoSkin)" />
          <Ellipse cx="168" cy="74" rx="7" ry="10" fill="#F472B6" />

          {/* Cabeza y cuerpo */}
          <Path d="M65 110 C65 65, 175 65, 175 110 C175 140, 65 140, 65 110 Z" fill="url(#hippoSkin)" />
          <Path d="M58 130 C45 180, 50 220, 85 225 C110 228, 130 228, 155 225 C190 220, 195 180, 182 130 Z" fill="url(#hippoSkin)" />
          <Ellipse cx="120" cy="185" rx="42" ry="32" fill="#C7D2FE" />

          {/* Patitas */}
          <Circle cx="70" cy="195" r="14" fill="#4F46E5" />
          <Circle cx="170" cy="195" r="14" fill="#4F46E5" />

          {/* Hocico tierno */}
          <Ellipse cx="120" cy="142" rx="60" ry="36" fill="url(#snoutGradient)" />
          <Circle cx="102" cy="132" r="6" fill="#3730A3" />
          <Circle cx="138" cy="132" r="6" fill="#3730A3" />

          {/* Dientes */}
          <Path d="M96 156 Q100 166 104 156 Z" fill="#FFFFFF" />
          <Path d="M136 156 Q140 166 144 156 Z" fill="#FFFFFF" />

          {/* Ojos expresivos */}
          <Ellipse cx="95" cy="95" rx="9" ry="10" fill="#1E1B4B" />
          <Ellipse cx="145" cy="95" rx="9" ry="10" fill="#1E1B4B" />
          <Circle cx="98" cy="91" r="3.5" fill="#FFFFFF" />
          <Circle cx="148" cy="91" r="3.5" fill="#FFFFFF" />

          {/* Cachetes rosados */}
          <Ellipse cx="76" cy="116" rx="9" ry="6" fill="#F472B6" opacity="0.6" />
          <Ellipse cx="164" cy="116" rx="9" ry="6" fill="#F472B6" opacity="0.6" />
        </Svg>
      </View>

      {/* Botones de acción rápida si está habilitada la interacción */}
      {onAction && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.btn} onPress={() => onAction('pet')}>
            <Text style={styles.btnIcon}>💖</Text>
            <Text style={styles.btnLabel}>Cariño</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => onAction('feed')}>
            <Text style={styles.btnIcon}>🍎</Text>
            <Text style={styles.btnLabel}>Comer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => onAction('hydrate')}>
            <Text style={styles.btnIcon}>💧</Text>
            <Text style={styles.btnLabel}>Agua</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => onAction('breathe')}>
            <Text style={styles.btnIcon}>🌬️</Text>
            <Text style={styles.btnLabel}>Calma</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  svgWrapper: { alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btn: { backgroundColor: '#F8FAFC', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  btnIcon: { fontSize: 16 },
  btnLabel: { fontSize: 9, fontWeight: '700', color: '#475569', marginTop: 2 },
});
