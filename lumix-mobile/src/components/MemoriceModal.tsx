/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/MemoriceModal.tsx
 *
 * Mini-juego "Memorice de emociones": unir cada emoji con el nombre de su emoción.
 * Cada par encontrado muestra una frase breve sobre esa emoción (educación socioemocional).
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Sheet } from './Sheet';
import { mockService, LumixState } from '../services/mockService';
import { CartaMemorice, EMOCIONES, barajarMemorice, emocionPorId, premiosRestantes } from '../games/juegos';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onStateChange: (state: LumixState) => void;
}

export default function MemoriceModal({ visible, onClose, onStateChange }: Props) {
  const [cartas, setCartas] = useState<CartaMemorice[]>(barajarMemorice);
  const [abiertas, setAbiertas] = useState<string[]>([]); // claves de las cartas dadas vuelta (máx. 2)
  const [encontradas, setEncontradas] = useState<string[]>([]); // ids de emociones ya unidas
  const [intentos, setIntentos] = useState(0);
  const [ultimaFrase, setUltimaFrase] = useState<string | null>(null);
  const [premio, setPremio] = useState<string | null>(null);
  const [restantes, setRestantes] = useState(0);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  const nuevaPartida = () => {
    if (espera.current) clearTimeout(espera.current);
    setCartas(barajarMemorice());
    setAbiertas([]);
    setEncontradas([]);
    setIntentos(0);
    setUltimaFrase(null);
    setPremio(null);
    setRestantes(premiosRestantes(mockService.getLumixState().juegos, 'memorice'));
  };

  useEffect(() => {
    if (visible) nuevaPartida();
    return () => {
      if (espera.current) clearTimeout(espera.current);
    };
  }, [visible]);

  const terminado = encontradas.length === EMOCIONES.length;

  const elegir = (carta: CartaMemorice) => {
    if (abiertas.length === 2 || abiertas.includes(carta.clave) || encontradas.includes(carta.emocionId)) return;
    const nuevas = [...abiertas, carta.clave];
    setAbiertas(nuevas);
    if (nuevas.length < 2) return;

    const [a, b] = nuevas.map((clave) => cartas.find((c) => c.clave === clave)!);
    const totalIntentos = intentos + 1;
    setIntentos(totalIntentos);
    if (a.emocionId === b.emocionId) {
      const unidas = [...encontradas, a.emocionId];
      setEncontradas(unidas);
      setAbiertas([]);
      const emocion = emocionPorId(a.emocionId);
      setUltimaFrase(`${emocion.emoji} ${emocion.nombre}: ${emocion.frase}`);
      if (unidas.length === EMOCIONES.length) {
        const res = mockService.registrarJuego('memorice', totalIntentos);
        onStateChange(res.state);
        setPremio(res.message);
        setRestantes(premiosRestantes(res.state.juegos, 'memorice'));
      }
    } else {
      espera.current = setTimeout(() => setAbiertas([]), 900);
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      icon="🧠"
      iconBg={colors.amber100}
      title="Memorice de emociones"
      subtitle="Une cada emoji con el nombre de su emoción"
    >
      <View style={styles.cuerpo}>
        <View style={styles.infoFila}>
          <Text style={styles.info}>
            Pares: {encontradas.length}/{EMOCIONES.length} · Intentos: {intentos}
          </Text>
          <Text style={styles.info}>{restantes > 0 ? `🎁 Premios hoy: ${restantes}` : '🎁 Premios de hoy listos'}</Text>
        </View>

        <View style={styles.grilla}>
          {cartas.map((carta) => {
            const emocion = emocionPorId(carta.emocionId);
            const unida = encontradas.includes(carta.emocionId);
            const visible_ = unida || abiertas.includes(carta.clave);
            return (
              <TouchableOpacity
                key={carta.clave}
                style={[styles.carta, visible_ ? styles.cartaAbierta : styles.cartaCerrada, unida && styles.cartaUnida]}
                onPress={() => elegir(carta)}
                activeOpacity={0.8}
                accessibilityLabel={visible_ ? (carta.tipo === 'emoji' ? `Emoji de ${emocion.nombre}` : emocion.nombre) : 'Carta tapada'}
              >
                {visible_ ? (
                  carta.tipo === 'emoji' ? (
                    <Text style={styles.emoji}>{emocion.emoji}</Text>
                  ) : (
                    <Text style={styles.nombre} numberOfLines={1} adjustsFontSizeToFit>
                      {emocion.nombre}
                    </Text>
                  )
                ) : (
                  <Text style={styles.reverso}>🦛</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {ultimaFrase && !terminado && <Text style={styles.frase}>{ultimaFrase}</Text>}

        {terminado && (
          <View style={styles.fin}>
            <Text style={styles.finTitulo}>🎉 ¡Encontraste todas las emociones!</Text>
            <Text style={styles.finTexto}>
              Lo lograste en {intentos} intentos. Reconocer lo que sentimos es el primer paso para cuidarnos.
            </Text>
            {premio && <Text style={styles.finPremio}>{premio}</Text>}
            <TouchableOpacity style={styles.boton} onPress={nuevaPartida}>
              <Text style={styles.botonTexto}>Jugar de nuevo</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  cuerpo: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  infoFila: { flexDirection: 'row', justifyContent: 'space-between' },
  info: { fontSize: 11, fontWeight: '700', color: colors.slate600 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  carta: { width: '23%', aspectRatio: 0.8, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, paddingHorizontal: 2 },
  cartaCerrada: { backgroundColor: colors.indigo500, borderColor: colors.indigo600 },
  cartaAbierta: { backgroundColor: colors.white, borderColor: colors.indigo200 },
  cartaUnida: { backgroundColor: colors.emerald50, borderColor: colors.emerald500 },
  reverso: { fontSize: 22, opacity: 0.9 },
  emoji: { fontSize: 30 },
  nombre: { fontSize: 12, fontWeight: '800', color: colors.slate800 },
  frase: { fontSize: 12, color: colors.indigo900, backgroundColor: colors.indigo50, borderWidth: 1, borderColor: colors.indigo100, padding: 10, borderRadius: 14, overflow: 'hidden' },
  fin: { alignItems: 'center', gap: 6, backgroundColor: colors.emerald50, borderWidth: 1, borderColor: colors.emerald200, padding: 14, borderRadius: 18 },
  finTitulo: { fontSize: 14, fontWeight: '900', color: colors.emerald900, textAlign: 'center' },
  finTexto: { fontSize: 12, color: colors.slate600, textAlign: 'center' },
  finPremio: { fontSize: 11, fontWeight: '700', color: colors.emerald700, textAlign: 'center' },
  boton: { marginTop: 4, backgroundColor: colors.indigo600, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
  botonTexto: { color: colors.white, fontWeight: '800', fontSize: 13 },
});
