/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/SemaforoModal.tsx
 *
 * Semáforo Emocional Diario en 3 pasos (meta < 45 segundos):
 * 1. Nivel (verde, amarillo, rojo)  2. Situación escolar  3. Nota opcional y confirmación
 * El color y la situación llegan a Convivencia Escolar (la nota personal queda en el celular).
 * En rojo, la base de datos crea además una alerta para la Dupla Psicosocial (prioridad Alta).
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Sheet } from './Sheet';
import { mockService, semaforoRespondidoHoy, NivelSemaforo } from '../services/mockService';
import { supabaseHabilitado } from '../supabase';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  onOpenAlert: () => void;
}

interface SubEmocion {
  id: string;
  nombre: string;
  categoria: string;
  icono: string;
}

const NIVELES: Record<NivelSemaforo, { titulo: string; detalle: string; emoji: string; bg: string; border: string; text: string }> = {
  verde: { titulo: 'Verde · Tranquilo y Feliz', detalle: 'Me siento motivado, en calma o con energía positiva.', emoji: '🙂', bg: colors.emerald50, border: colors.emerald200, text: colors.emerald900 },
  amarillo: { titulo: 'Amarillo · Cansado o Inquieto', detalle: 'Siento algo de estrés por pruebas o poca energía.', emoji: '😐', bg: colors.amber50, border: colors.amber200, text: colors.amber900 },
  rojo: { titulo: 'Rojo · Triste, Enojado o Abrumado', detalle: 'Es un día difícil o siento mucha presión encima.', emoji: '☹️', bg: colors.rose50, border: colors.rose200, text: colors.rose900 },
};

const SUB_EMOCIONES: Record<NivelSemaforo, SubEmocion[]> = {
  verde: [
    { id: 'calmado_estudio', nombre: 'Al día con las pruebas', categoria: 'Evaluaciones y Estudios', icono: '📚' },
    { id: 'feliz_amigos', nombre: 'Bien con mis compañeros', categoria: 'Compañeros y Clima', icono: '🤝' },
    { id: 'apoyo_familiar', nombre: 'Tranquilo en mi hogar', categoria: 'Entorno Familiar', icono: '🏡' },
    { id: 'motivado_general', nombre: 'Motivado y con energía', categoria: 'Ánimo General', icono: '⚡' },
  ],
  amarillo: [
    { id: 'estres_pruebas', nombre: 'Preocupado por notas', categoria: 'Evaluaciones y Estudios', icono: '📝' },
    { id: 'incomodo_amigos', nombre: 'Diferencias con amigos', categoria: 'Compañeros y Clima', icono: '💬' },
    { id: 'cansancio_general', nombre: 'Cansado o dormí poco', categoria: 'Ánimo General', icono: '🥱' },
    { id: 'inquietud_hogar', nombre: 'Preocupación en casa', categoria: 'Entorno Familiar', icono: '🏠' },
  ],
  rojo: [
    { id: 'angustia_estudios', nombre: 'Muy colapsado con notas', categoria: 'Evaluaciones y Estudios', icono: '📑' },
    { id: 'aislamiento_bullying', nombre: 'Me siento solo o excluido', categoria: 'Compañeros y Clima', icono: '🌧️' },
    { id: 'problema_familiar', nombre: 'Situación difícil familiar', categoria: 'Entorno Familiar', icono: '💔' },
    { id: 'tristeza_profunda', nombre: 'Muy triste o con rabia', categoria: 'Ánimo General', icono: '🥀' },
  ],
};

export default function SemaforoModal({ visible, onClose, onSaved, onOpenAlert }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nivel, setNivel] = useState<NivelSemaforo | null>(null);
  const [sub, setSub] = useState<SubEmocion | null>(null);
  const [nota, setNota] = useState('');
  const [segundos, setSegundos] = useState(0);
  const [resultado, setResultado] = useState<{ conRecompensa: boolean; nivel: NivelSemaforo; aviso?: string } | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Reinicia el flujo y el cronómetro cada vez que se abre
  useEffect(() => {
    if (!visible) return;
    setStep(1);
    setNivel(null);
    setSub(null);
    setNota('');
    setResultado(null);
    setSegundos(0);
    const timer = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [visible]);

  const yaRespondioHoy = semaforoRespondidoHoy(mockService.getLumixState());

  const confirmar = async () => {
    if (!nivel || !sub || guardando) return;
    setGuardando(true);
    const subemocion = `${sub.nombre} (${sub.categoria})`;
    const conRecompensa = mockService.registerSemaforo(nivel, subemocion, nota.trim() || undefined);
    let aviso: string | undefined;
    try {
      await mockService.enviarCheckin(nivel, subemocion);
    } catch (e) {
      aviso = `Tu check-in quedó en el celular, pero no llegó al colegio (${e instanceof Error ? e.message : 'sin conexión'}).`;
    }
    setGuardando(false);
    setResultado({ conRecompensa, nivel, aviso });
    onSaved();
  };

  const timerBadge = (
    <View style={[styles.timer, segundos > 45 && { backgroundColor: colors.amber100 }]}>
      <Text style={[styles.timerText, segundos > 45 && { color: colors.amber700 }]}>⏱ {segundos}s</Text>
    </View>
  );

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      icon="🚦"
      iconBg={colors.emerald100}
      title="Semáforo Emocional"
      subtitle="Colegio Fénix · Check-in diario"
      headerRight={resultado ? undefined : timerBadge}
    >
      {resultado ? (
        <View style={styles.reward}>
          <Text style={styles.rewardEmoji}>🎉</Text>
          <Text style={styles.rewardTitle}>{resultado.conRecompensa ? '¡Check-in registrado!' : '¡Check-in actualizado!'}</Text>
          <Text style={styles.rewardText}>
            {resultado.conRecompensa
              ? 'Lumix se siente muy acompañado y comprendido gracias a tu reporte diario.'
              : 'Guardamos tu nuevo estado de hoy. Las recompensas se ganan una vez al día.'}
          </Text>
          {resultado.aviso && <Text style={styles.aviso}>{resultado.aviso}</Text>}
          {resultado.conRecompensa && (
            <View style={styles.chips}>
              <Text style={[styles.chip, { backgroundColor: colors.amber50, color: colors.amber700 }]}>✨ +25 XP</Text>
              <Text style={[styles.chip, { backgroundColor: colors.rose50, color: colors.rose700 }]}>💖 +15 Ánimo</Text>
              <Text style={[styles.chip, { backgroundColor: colors.sky50, color: colors.indigo700 }]}>🪙 +5</Text>
            </View>
          )}
          {resultado.nivel === 'rojo' && !resultado.aviso && (
            <Text style={styles.avisoDupla}>
              💜 Avisamos a la Dupla Psicosocial para que te contacte pronto. Si necesitas hablar ahora, usa el botón de abajo.
            </Text>
          )}
          {resultado.nivel === 'rojo' && (
            <TouchableOpacity
              style={styles.alertCta}
              onPress={() => {
                onClose();
                onOpenAlert();
              }}
            >
              <Text style={styles.alertCtaText}>🚨 Quiero hablar con la Dupla Psicosocial</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
            <Text style={styles.secondaryBtnText}>Volver a Lumix</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.stepRow}>
            <Text style={styles.stepText}>Paso {step} de 3</Text>
            <View style={styles.dots}>
              {[1, 2, 3].map((n) => (
                <View key={n} style={[styles.dot, step >= n && styles.dotActive]} />
              ))}
            </View>
          </View>

          {step === 1 && (
            <View style={{ gap: 10 }}>
              <Text style={styles.question}>¿Cómo sientes tu ánimo escolar en este momento?</Text>
              {(Object.keys(NIVELES) as NivelSemaforo[]).map((n) => {
                const info = NIVELES[n];
                return (
                  <TouchableOpacity
                    key={n}
                    style={[styles.nivelBtn, { backgroundColor: info.bg, borderColor: info.border }]}
                    onPress={() => {
                      setNivel(n);
                      setStep(2);
                    }}
                  >
                    <Text style={styles.nivelEmoji}>{info.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.nivelTitle, { color: info.text }]}>{info.titulo}</Text>
                      <Text style={[styles.nivelDetail, { color: info.text }]}>{info.detalle}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {step === 2 && nivel && (
            <View style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.question}>¿Qué situación describe mejor este sentimiento?</Text>
                <TouchableOpacity onPress={() => setStep(1)}>
                  <Text style={styles.link}>Cambiar</Text>
                </TouchableOpacity>
              </View>
              {SUB_EMOCIONES[nivel].map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={styles.subBtn}
                  onPress={() => {
                    setSub(s);
                    setStep(3);
                  }}
                >
                  <Text style={styles.subIcon}>{s.icono}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subName}>{s.nombre}</Text>
                    <Text style={styles.subCat}>{s.categoria.toUpperCase()}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {step === 3 && nivel && sub && (
            <View style={{ gap: 12 }}>
              <View style={styles.summary}>
                <Text style={styles.subIcon}>{sub.icono}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.nivelTag, { backgroundColor: NIVELES[nivel].bg, color: NIVELES[nivel].text }]}>
                    NIVEL {nivel.toUpperCase()}
                  </Text>
                  <Text style={styles.subName}>{sub.nombre}</Text>
                </View>
                <TouchableOpacity onPress={() => setStep(2)}>
                  <Text style={styles.link}>Editar</Text>
                </TouchableOpacity>
              </View>

              <View>
                <Text style={styles.label}>Nota o comentario para ti (opcional):</Text>
                <TextInput
                  style={styles.input}
                  value={nota}
                  onChangeText={setNota}
                  placeholder="Ej: Mañana tengo prueba de matemáticas y estudié..."
                  placeholderTextColor={colors.slate400}
                  maxLength={140}
                  multiline
                />
                <Text style={styles.counter}>{nota.length}/140 caracteres · solo tú la ves</Text>
                {supabaseHabilitado && (
                  <Text style={styles.counter}>Tu color y situación los ve solo Convivencia Escolar.</Text>
                )}
              </View>

              {nivel === 'rojo' && (
                <View style={styles.redNotice}>
                  <Text style={styles.redNoticeText}>
                    💙 Importante: tu semáforo es privado. Si necesitas conversar con alguien hoy, la Dupla Psicosocial
                    está disponible en el botón de alerta.
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.primaryBtn} onPress={confirmar}>
                <Text style={styles.primaryBtnText}>{yaRespondioHoy ? 'Actualizar check-in de hoy' : 'Confirmar check-in (+25 XP)'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  timer: { backgroundColor: colors.slate100, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  timerText: { fontSize: 11, fontWeight: '700', color: colors.slate600 },
  stepRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepText: { fontSize: 12, fontWeight: '700', color: colors.slate500 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 24, height: 6, borderRadius: 3, backgroundColor: colors.slate200 },
  dotActive: { backgroundColor: colors.indigo600 },
  question: { fontSize: 13, color: colors.slate600, fontWeight: '600', flexShrink: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  link: { fontSize: 12, fontWeight: '700', color: colors.indigo600 },
  nivelBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 2 },
  nivelEmoji: { fontSize: 30 },
  nivelTitle: { fontSize: 14, fontWeight: '800' },
  nivelDetail: { fontSize: 11, marginTop: 2, opacity: 0.85 },
  subBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.slate200, backgroundColor: colors.white },
  subIcon: { fontSize: 26 },
  subName: { fontSize: 13, fontWeight: '700', color: colors.slate800 },
  subCat: { fontSize: 10, fontWeight: '700', color: colors.slate400, marginTop: 2, letterSpacing: 0.5 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200 },
  nivelTag: { alignSelf: 'flex-start', fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden', marginBottom: 2 },
  label: { fontSize: 12, fontWeight: '700', color: colors.slate700, marginBottom: 6 },
  input: { minHeight: 60, borderWidth: 1, borderColor: colors.slate200, borderRadius: 14, padding: 10, fontSize: 13, color: colors.slate900, backgroundColor: colors.slate50, textAlignVertical: 'top' },
  counter: { fontSize: 10, color: colors.slate400, textAlign: 'right', marginTop: 4 },
  redNotice: { padding: 12, borderRadius: 14, backgroundColor: colors.rose50, borderWidth: 1, borderColor: colors.rose200 },
  redNoticeText: { fontSize: 12, color: colors.rose900, lineHeight: 17 },
  primaryBtn: { backgroundColor: colors.indigo600, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  reward: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  rewardEmoji: { fontSize: 48 },
  rewardTitle: { fontSize: 20, fontWeight: '800', color: colors.slate800 },
  rewardText: { fontSize: 13, color: colors.slate500, textAlign: 'center', lineHeight: 18 },
  avisoDupla: { fontSize: 12, color: colors.indigo700, backgroundColor: colors.sky50, padding: 8, borderRadius: 10, textAlign: 'center' },
  aviso: { fontSize: 12, color: colors.amber700, backgroundColor: colors.amber50, padding: 8, borderRadius: 10, textAlign: 'center' },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  chip: { fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  alertCta: { alignSelf: 'stretch', backgroundColor: colors.rose600, borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  alertCtaText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  secondaryBtn: { alignSelf: 'stretch', backgroundColor: colors.slate800, borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  secondaryBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },
});
