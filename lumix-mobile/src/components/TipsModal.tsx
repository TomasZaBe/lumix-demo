/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/TipsModal.tsx
 *
 * Pausas y tips preventivos:
 * - Respiración 4-7-8 guiada con un círculo que se expande y contrae
 * - Pomodoro Fénix (25 min de estudio / 5 min de pausa activa)
 * - Consejos de autocuidado
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Easing, Platform } from 'react-native';
import { Sheet } from './Sheet';
import { mockService } from '../services/mockService';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onCompleteExercise: () => void;
}

type Fase = 'Inhala' | 'Sostén' | 'Exhala';
const DURACION: Record<Fase, number> = { Inhala: 4, Sostén: 7, Exhala: 8 };
const SIGUIENTE: Record<Fase, Fase> = { Inhala: 'Sostén', Sostén: 'Exhala', Exhala: 'Inhala' };
const COLOR_FASE: Record<Fase, string> = { Inhala: colors.emerald200, Sostén: '#BAE6FD', Exhala: '#DDD6FE' };
const INSTRUCCION: Record<Fase, string> = {
  Inhala: 'Inhala por la nariz suavemente (4s)',
  Sostén: 'Retén el aire con serenidad (7s)',
  Exhala: 'Exhala por la boca lentamente (8s)',
};

const CONSEJOS = [
  { titulo: '💧 La regla del agua y oxígeno', desc: 'Cuando sientas angustia o bloqueo en clases, toma dos sorbos de agua fría y respira hondo.' },
  { titulo: '✍️ Desahogo en papel', desc: 'Escribe todo lo que te preocupa durante 2 minutos. Ver tus pensamientos afuera reduce la sensación de caos interno.' },
  { titulo: '👥 La técnica 5-4-3-2-1 para aterrizar', desc: 'Nombra 5 cosas que ves, 4 que puedes tocar, 3 que escuchas, 2 que hueles y 1 que saboreas.' },
  { titulo: '🛌 Higiene del sueño escolar', desc: 'Deja las pantallas 30 minutos antes de dormir. Dormir menos de 7 horas aumenta la irritabilidad al día siguiente.' },
];

const POMODORO_ESTUDIO = 25 * 60;
const POMODORO_PAUSA = 5 * 60;
const nativeDriver = Platform.OS !== 'web';

const formato = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function TipsModal({ visible, onClose, onCompleteExercise }: Props) {
  const [tab, setTab] = useState<'478' | 'pomodoro' | 'tips'>('478');

  // Respiración 4-7-8
  const [respirando, setRespirando] = useState(false);
  const [fase, setFase] = useState<Fase>('Inhala');
  const [restante, setRestante] = useState(4);
  const [ciclos, setCiclos] = useState(0);
  const escala = useRef(new Animated.Value(1)).current;

  // Pomodoro
  const [pomodoro, setPomodoro] = useState(POMODORO_ESTUDIO);
  const [pomodoroActivo, setPomodoroActivo] = useState(false);
  const [enPausa, setEnPausa] = useState(false);

  // Cuenta regresiva de la fase de respiración
  useEffect(() => {
    if (!respirando) return;
    const timer = setInterval(() => setRestante((r) => r - 1), 1000);
    return () => clearInterval(timer);
  }, [respirando]);

  // Al terminar una fase pasa a la siguiente (Inhala → Sostén → Exhala → Inhala)
  useEffect(() => {
    if (!respirando || restante > 0) return;
    const siguiente = SIGUIENTE[fase];
    if (siguiente === 'Inhala') setCiclos((c) => c + 1);
    setFase(siguiente);
  }, [restante, respirando, fase]);

  // Al cambiar de fase: reinicia el contador y anima el círculo
  useEffect(() => {
    if (!respirando) {
      Animated.timing(escala, { toValue: 1, duration: 400, useNativeDriver: nativeDriver }).start();
      return;
    }
    setRestante(DURACION[fase]);
    const destino = fase === 'Exhala' ? 0.9 : 1.4;
    Animated.timing(escala, {
      toValue: destino,
      duration: fase === 'Sostén' ? 300 : DURACION[fase] * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: nativeDriver,
    }).start();
  }, [fase, respirando, escala]);

  // Pomodoro: cuenta regresiva mientras está activo
  useEffect(() => {
    if (!pomodoroActivo) return;
    const timer = setInterval(() => setPomodoro((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [pomodoroActivo]);

  // Al llegar a 0 alterna entre estudio y pausa
  useEffect(() => {
    if (pomodoro > 0) return;
    setPomodoro(enPausa ? POMODORO_ESTUDIO : POMODORO_PAUSA);
    setEnPausa(!enPausa);
  }, [pomodoro, enPausa]);

  // Al cerrar se detienen los temporizadores
  useEffect(() => {
    if (!visible) {
      setRespirando(false);
      setPomodoroActivo(false);
    }
  }, [visible]);

  const iniciarRespiracion = () => {
    setFase('Inhala');
    setRestante(4);
    setCiclos(0);
    setRespirando(true);
  };

  const terminarRespiracion = () => {
    setRespirando(false);
    mockService.interactWithLumix('breathe');
    onCompleteExercise();
  };

  return (
    <Sheet visible={visible} onClose={onClose} icon="🌬️" iconBg={colors.teal100} title="Pausas y Tips Preventivos" subtitle="Manejo de estrés escolar con Lumix">
      <View style={styles.tabs}>
        {(
          [
            ['478', 'Respiración 4-7-8'],
            ['pomodoro', 'Pomodoro'],
            ['tips', 'Consejos'],
          ] as const
        ).map(([id, label]) => (
          <TouchableOpacity key={id} style={[styles.tab, tab === id && styles.tabActive]} onPress={() => setTab(id)}>
            <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === '478' && (
        <View style={styles.center}>
          <Text style={styles.text}>
            El <Text style={{ fontWeight: '800' }}>método 4-7-8</Text> reduce el ritmo cardíaco y ayuda a calmar la mente antes de
            una prueba o presentación.
          </Text>
          <View style={styles.circleArea}>
            <Animated.View
              style={[styles.circle, { backgroundColor: respirando ? COLOR_FASE[fase] : colors.emerald100, transform: [{ scale: escala }] }]}
            >
              <Text style={styles.circleLabel}>{respirando ? fase : 'Listo'}</Text>
              <Text style={styles.circleValue}>{respirando ? Math.max(restante, 1) : '4-7-8'}</Text>
            </Animated.View>
          </View>
          <Text style={styles.small}>
            {respirando ? `Ciclo #${ciclos + 1} · ${INSTRUCCION[fase]}` : 'Presiona comenzar para sincronizar tu respiración'}
          </Text>
          {respirando ? (
            <View style={styles.row}>
              <TouchableOpacity style={[styles.btn, styles.btnLight]} onPress={() => setRespirando(false)}>
                <Text style={styles.btnLightText}>Pausar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { backgroundColor: colors.emerald600 }]} onPress={terminarRespiracion}>
                <Text style={styles.btnText}>Listo (+20 Ánimo)</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={[styles.btn, styles.btnFull, { backgroundColor: colors.teal600 }]} onPress={iniciarRespiracion}>
              <Text style={styles.btnText}>▶ Iniciar respiración 4-7-8</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {tab === 'pomodoro' && (
        <View style={styles.center}>
          <Text style={[styles.badge, enPausa ? { backgroundColor: colors.emerald100, color: colors.emerald700 } : { backgroundColor: colors.indigo100, color: colors.indigo700 }]}>
            {enPausa ? '🌿 Pausa activa de descanso' : '📖 Bloque de estudio concentrado'}
          </Text>
          <Text style={styles.clock}>{formato(pomodoro)}</Text>
          <Text style={styles.text}>
            Estudia 25 minutos sin mirar el celular ni redes sociales, luego descansa 5 minutos mirando hacia la ventana o
            estirándote.
          </Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.indigo600 }]} onPress={() => setPomodoroActivo(!pomodoroActivo)}>
              <Text style={styles.btnText}>{pomodoroActivo ? '⏸ Pausar' : '▶ Iniciar'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnLight]}
              onPress={() => {
                setPomodoroActivo(false);
                setEnPausa(false);
                setPomodoro(POMODORO_ESTUDIO);
              }}
            >
              <Text style={styles.btnLightText}>↺ Reiniciar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {tab === 'tips' && (
        <View style={{ gap: 10 }}>
          {CONSEJOS.map((c) => (
            <View key={c.titulo} style={styles.tip}>
              <Text style={styles.tipTitle}>{c.titulo}</Text>
              <Text style={styles.tipDesc}>{c.desc}</Text>
            </View>
          ))}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.slate100, borderRadius: 14, padding: 4, gap: 4 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabActive: { backgroundColor: colors.white },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  tabTextActive: { color: colors.indigo700 },
  center: { alignItems: 'center', gap: 14 },
  text: { fontSize: 13, color: colors.slate600, textAlign: 'center', lineHeight: 19 },
  small: { fontSize: 12, color: colors.slate500, fontWeight: '600', textAlign: 'center' },
  circleArea: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.white },
  circleLabel: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  circleValue: { fontSize: 24, fontWeight: '900', color: colors.indigo900 },
  row: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  btnFull: { alignSelf: 'stretch', flex: 0 },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  btnLight: { backgroundColor: colors.slate100 },
  btnLightText: { color: colors.slate700, fontWeight: '700', fontSize: 13 },
  badge: { fontSize: 12, fontWeight: '800', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  clock: { fontSize: 48, fontWeight: '900', color: colors.slate800, fontVariant: ['tabular-nums'], letterSpacing: 2 },
  tip: { padding: 12, borderRadius: 16, backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200 },
  tipTitle: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  tipDesc: { fontSize: 12, color: colors.slate600, marginTop: 4, lineHeight: 17 },
});
