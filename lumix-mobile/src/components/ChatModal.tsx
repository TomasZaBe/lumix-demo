/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/ChatModal.tsx
 *
 * Chat de contención con Lumix (Gemini en el servidor, temperatura 0.2, sin diagnósticos).
 * Si el mensaje tiene señales de riesgo, sugiere activar el Botón de Alerta (el estudiante decide).
 */

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, FlatList, ScrollView } from 'react-native';
import { Sheet } from './Sheet';
import { mockService } from '../services/mockService';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onOpenAlert: () => void;
}

interface Mensaje {
  id: string;
  sender: 'user' | 'lumix';
  text: string;
  hora: string;
  suggestAlert?: boolean;
}

const BIENVENIDA: Mensaje = {
  id: 'welcome',
  sender: 'lumix',
  text: '¡Hola! Soy Lumix 🦛💙. Estoy aquí para escucharte y acompañarte con calma. Puedes contarme cómo te sientes hoy, si estás nervioso por alguna prueba o si solo necesitas un momento para respirar juntos.',
  hora: 'Ahora',
};

const SUGERENCIAS = [
  'Me siento abrumado con las pruebas 📚',
  'Enséñame a respirar con el 4-7-8 🌬️',
  'Tuve un mal día con un compañero 🌧️',
  'No tengo ganas de nada hoy 😴',
];

const horaActual = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function ChatModal({ visible, onClose, onOpenAlert }: Props) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([BIENVENIDA]);
  const [texto, setTexto] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const listRef = useRef<FlatList<Mensaje>>(null);

  useEffect(() => {
    const t = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    return () => clearTimeout(t);
  }, [mensajes, escribiendo]);

  const enviar = async (contenido?: string) => {
    const mensaje = (contenido ?? texto).trim();
    if (!mensaje || escribiendo) return;

    const historial = mensajes.slice(-6).map((m) => ({ sender: m.sender, text: m.text }));
    setMensajes((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: mensaje, hora: horaActual() }]);
    setTexto('');
    setEscribiendo(true);

    const respuesta = await mockService.chat(mensaje, historial);
    setMensajes((prev) => [
      ...prev,
      { id: `l-${Date.now()}`, sender: 'lumix', text: respuesta.reply, hora: horaActual(), suggestAlert: respuesta.suggestAlert },
    ]);
    setEscribiendo(false);
  };

  const abrirAlerta = () => {
    onClose();
    onOpenAlert();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      icon="🦛"
      iconBg={colors.indigo100}
      title="Lumix el Hipopótamo"
      subtitle="Contención socioemocional · IA Fénix"
      scroll={false}
      fullHeight
    >
      <View style={styles.banner}>
        <Text style={styles.bannerText}>🛡️ Espacio seguro: no emite diagnósticos médicos.</Text>
        <TouchableOpacity onPress={abrirAlerta}>
          <Text style={styles.bannerLink}>Pedir ayuda</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={mensajes}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.msgWrap, item.sender === 'user' ? styles.msgRight : styles.msgLeft]}>
            <View style={[styles.bubble, item.sender === 'user' ? styles.bubbleUser : styles.bubbleLumix]}>
              <Text style={[styles.bubbleText, item.sender === 'user' && { color: colors.white }]}>{item.text}</Text>
            </View>
            <Text style={styles.hora}>{item.hora}</Text>
            {item.suggestAlert && (
              <View style={styles.alertCard}>
                <Text style={styles.alertTitle}>🛡️ Lumix quiere cuidarte</Text>
                <Text style={styles.alertText}>
                  Noté que puedes estar pasando por un momento muy difícil. ¿Te gustaría que la Dupla Psicosocial te contacte?
                </Text>
                <TouchableOpacity style={styles.alertBtn} onPress={abrirAlerta}>
                  <Text style={styles.alertBtnText}>Activar Botón de Alerta Escolar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListFooterComponent={escribiendo ? <Text style={styles.typing}>🦛 Lumix está pensando con cariño...</Text> : undefined}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
        {SUGERENCIAS.map((s) => (
          <TouchableOpacity key={s} style={styles.chip} onPress={() => enviar(s)}>
            <Text style={styles.chipText}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={texto}
          onChangeText={setTexto}
          placeholder="Escribe cómo te sientes..."
          placeholderTextColor={colors.slate400}
          onSubmitEditing={() => enviar()}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!texto.trim() || escribiendo) && { opacity: 0.4 }]}
          onPress={() => enviar()}
          disabled={!texto.trim() || escribiendo}
          accessibilityLabel="Enviar"
        >
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.indigo50 },
  bannerText: { fontSize: 11, color: colors.indigo900, flexShrink: 1 },
  bannerLink: { fontSize: 11, fontWeight: '800', color: colors.rose600, textDecorationLine: 'underline' },
  list: { padding: 16, gap: 10 },
  msgWrap: { maxWidth: '88%' },
  msgLeft: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  msgRight: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleUser: { backgroundColor: colors.indigo600, borderTopRightRadius: 4 },
  bubbleLumix: { backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200, borderTopLeftRadius: 4 },
  bubbleText: { fontSize: 13, lineHeight: 19, color: colors.slate800 },
  hora: { fontSize: 10, color: colors.slate400, marginTop: 3, paddingHorizontal: 4 },
  alertCard: { marginTop: 6, padding: 12, borderRadius: 14, backgroundColor: colors.rose50, borderWidth: 1, borderColor: colors.rose200, gap: 4 },
  alertTitle: { fontSize: 12, fontWeight: '800', color: colors.rose900 },
  alertText: { fontSize: 11, color: colors.rose700, lineHeight: 16 },
  alertBtn: { marginTop: 4, backgroundColor: colors.rose600, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  alertBtnText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  typing: { fontSize: 12, color: colors.slate400, paddingVertical: 4 },
  chipsScroll: { flexGrow: 0, borderTopWidth: 1, borderTopColor: colors.slate100 },
  chips: { gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  chip: { backgroundColor: colors.slate100, borderWidth: 1, borderColor: colors.slate200, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { fontSize: 11, color: colors.slate600, fontWeight: '500' },
  inputBar: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 6, alignItems: 'center' },
  input: { flex: 1, backgroundColor: colors.slate100, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: colors.slate900 },
  sendBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.indigo600, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: colors.white, fontSize: 18, fontWeight: '800' },
});
