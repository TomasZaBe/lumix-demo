/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/LumixPet.tsx
 *
 * "Lumix el Hipopótamo" dibujado con react-native-svg:
 * - Flota suavemente; duerme (ojos cerrados y Zzz) cuando su energía está muy baja
 * - Muestra el accesorio equipado de la tienda
 * - Tocarlo le da cariño; los botones de acción lo alimentan, hidratan o hacen respirar
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Easing, Platform } from 'react-native';
import Svg, { Circle, Ellipse, Path, LinearGradient, Stop, Defs } from 'react-native-svg';
import { AccionLumix } from '../services/mockService';
import { colors } from '../theme';

interface LumixPetProps {
  energy: number;
  happiness: number;
  equippedItem: string | null;
  size?: number;
  onAction?: (action: AccionLumix) => void;
}

// Accesorios de la tienda y dónde van sobre el dibujo (proporción del tamaño)
const ACCESORIOS: Record<string, { icono: string; top: number; left: number; escala: number }> = {
  bufanda_fenix: { icono: '🧣', top: 0.8, left: 0.5, escala: 0.2 },
  gorro_graduacion: { icono: '🎓', top: 0.24, left: 0.5, escala: 0.24 },
  lentes_sol: { icono: '🕶️', top: 0.4, left: 0.5, escala: 0.24 },
  capa_heroe: { icono: '🦸', top: 0.78, left: 0.84, escala: 0.18 },
  aureola_zen: { icono: '✨', top: 0.16, left: 0.5, escala: 0.2 },
};

const REACCIONES: Record<AccionLumix, string> = {
  pet: '💖 ¡Cariño!',
  feed: '🍎 ¡Ñam ñam!',
  hydrate: '💧 ¡Hidratado!',
  breathe: '🌬️ ¡Paz 4-7-8!',
};

const nativeDriver = Platform.OS !== 'web';

export function LumixPet({ energy, happiness, equippedItem, size = 180, onAction }: LumixPetProps) {
  const isSleeping = energy <= 20;
  const isSadOrTired = happiness < 40 || energy < 35;

  const flotar = useRef(new Animated.Value(0)).current;
  const pulso = useRef(new Animated.Value(1)).current;
  const reaccionY = useRef(new Animated.Value(0)).current;
  const [reaccion, setReaccion] = useState<string | null>(null);

  // Flotación continua (más lenta cuando duerme)
  useEffect(() => {
    const duracion = isSleeping ? 1800 : 1400;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flotar, { toValue: 1, duration: duracion, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
        Animated.timing(flotar, { toValue: 0, duration: duracion, easing: Easing.inOut(Easing.sin), useNativeDriver: nativeDriver }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [flotar, isSleeping]);

  const handleAction = (action: AccionLumix) => {
    if (!onAction) return;
    setReaccion(REACCIONES[action]);
    reaccionY.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(pulso, { toValue: 1.08, duration: 150, useNativeDriver: nativeDriver }),
        Animated.spring(pulso, { toValue: 1, friction: 3, useNativeDriver: nativeDriver }),
      ]),
      Animated.timing(reaccionY, { toValue: 1, duration: 900, useNativeDriver: nativeDriver }),
    ]).start(() => setReaccion(null));
    onAction(action);
  };

  const accesorio = equippedItem ? ACCESORIOS[equippedItem] : undefined;
  const translateY = flotar.interpolate({ inputRange: [0, 1], outputRange: [0, isSleeping ? 3 : -6] });
  const auraColor = isSleeping ? colors.indigo100 : isSadOrTired ? colors.amber100 : colors.sky100;

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={0.9} onPress={() => handleAction('pet')} disabled={!onAction}>
        <View style={[styles.aura, { width: size, height: size, borderRadius: size / 2, backgroundColor: auraColor }]} />
        <Animated.View style={{ width: size, height: size, transform: [{ translateY }, { scale: pulso }] }}>
          <Svg width={size} height={size} viewBox="0 0 240 240">
            <Defs>
              <LinearGradient id="hippoSkin" x1="120" y1="20" x2="120" y2="220" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#818CF8" />
                <Stop offset="0.5" stopColor="#6366F1" />
                <Stop offset="1" stopColor="#4F46E5" />
              </LinearGradient>
              <LinearGradient id="snoutGradient" x1="120" y1="110" x2="120" y2="180" gradientUnits="userSpaceOnUse">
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

            {/* Hocico */}
            <Ellipse cx="120" cy="142" rx="60" ry="36" fill="url(#snoutGradient)" />
            <Circle cx="102" cy="132" r="6" fill="#3730A3" />
            <Circle cx="138" cy="132" r="6" fill="#3730A3" />

            {/* Dientes */}
            <Path d="M96 156 Q100 166 104 156 Z" fill="#FFFFFF" />
            <Path d="M136 156 Q140 166 144 156 Z" fill="#FFFFFF" />

            {/* Ojos: cerrados si duerme */}
            {isSleeping ? (
              <>
                <Path d="M86 96 Q95 102 104 96" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" fill="none" />
                <Path d="M136 96 Q145 102 154 96" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <Ellipse cx="95" cy="95" rx="9" ry={isSadOrTired ? 7 : 10} fill="#1E1B4B" />
                <Ellipse cx="145" cy="95" rx="9" ry={isSadOrTired ? 7 : 10} fill="#1E1B4B" />
                <Circle cx="98" cy="91" r="3.5" fill="#FFFFFF" />
                <Circle cx="148" cy="91" r="3.5" fill="#FFFFFF" />
              </>
            )}

            {/* Cachetes */}
            <Ellipse cx="76" cy="116" rx="9" ry="6" fill="#F472B6" opacity={isSadOrTired ? 0.3 : 0.6} />
            <Ellipse cx="164" cy="116" rx="9" ry="6" fill="#F472B6" opacity={isSadOrTired ? 0.3 : 0.6} />
          </Svg>

          {accesorio && (
            <Text
              style={[
                styles.accesorio,
                {
                  fontSize: size * accesorio.escala,
                  top: size * accesorio.top - (size * accesorio.escala) / 2,
                  left: size * accesorio.left - (size * accesorio.escala) / 2,
                },
              ]}
            >
              {accesorio.icono}
            </Text>
          )}
          {isSleeping && <Text style={[styles.zzz, { left: size * 0.72 }]}>Zzz</Text>}
        </Animated.View>

        {reaccion && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.reaccion,
              {
                opacity: reaccionY.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
                transform: [{ translateY: reaccionY.interpolate({ inputRange: [0, 1], outputRange: [0, -40] }) }],
              },
            ]}
          >
            <Text style={styles.reaccionText}>{reaccion}</Text>
          </Animated.View>
        )}
      </TouchableOpacity>

      {onAction && (
        <View style={styles.actionRow}>
          {(
            [
              ['pet', '💖', 'Cariño'],
              ['feed', '🍎', 'Comer'],
              ['hydrate', '💧', 'Agua'],
              ['breathe', '🌬️', 'Calma'],
            ] as const
          ).map(([action, icon, label]) => (
            <TouchableOpacity key={action} style={styles.btn} onPress={() => handleAction(action)} accessibilityLabel={label}>
              <Text style={styles.btnIcon}>{icon}</Text>
              <Text style={styles.btnLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  aura: { position: 'absolute', opacity: 0.7, transform: [{ scale: 0.85 }] },
  accesorio: { position: 'absolute' },
  zzz: { position: 'absolute', top: 18, fontSize: 16, fontWeight: '800', color: colors.indigo500 },
  reaccion: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.sky100,
  },
  reaccionText: { fontSize: 12, fontWeight: '800', color: colors.indigo700 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  btn: {
    backgroundColor: colors.slate50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.slate200,
    minWidth: 62,
  },
  btnIcon: { fontSize: 18 },
  btnLabel: { fontSize: 10, fontWeight: '700', color: colors.slate600, marginTop: 2 },
});
