/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/screens/DocenteHomeScreen.tsx
 *
 * Pantalla del Docente / Profesor Jefe en el celular:
 * - Resumen ANÓNIMO de su curso (conteos, sin nombres ni motivos: Ley N° 21.430)
 * - Aviso cuando la Dupla Psicosocial recibe una alerta nueva de su curso (sin decir de quién)
 * - Comunicados del colegio y envío de comunicados a su curso
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MobileUser } from '../services/authService';
import { ComunicadoFuncionario, funcionariosService, ResumenCurso } from '../services/funcionariosService';
import { supabase } from '../supabase';
import { avisar, prepararAvisos } from '../notificaciones';
import { colors } from '../theme';

interface Props {
  user: MobileUser;
  onLogout: () => void;
}

// El docente no puede leer las alertas (RLS), así que el resumen se consulta cada 30 s y al volver a la app
const INTERVALO_MS = 30000;

export default function DocenteHomeScreen({ user, onLogout }: Props) {
  const [resumen, setResumen] = useState<ResumenCurso | null>(null);
  const [comunicados, setComunicados] = useState<ComunicadoFuncionario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [publicando, setPublicando] = useState(false);
  const [publicado, setPublicado] = useState<string | null>(null);
  const alertasPrevias = useRef<number | null>(null);

  const cargarResumen = useCallback(async () => {
    try {
      const r = await funcionariosService.resumenCurso();
      setResumen(r);
      setError(null);
      if (r) {
        const previas = alertasPrevias.current;
        if (previas !== null && r.alertas7d > previas) {
          // El aviso queda visible hasta que el docente lo cierra (puede no estar mirando la pantalla)
          setAviso('🛡️ La Dupla Psicosocial recibió una alerta nueva de tu curso y ya la está gestionando.');
          avisar('🛡️ Alerta en tu curso', `La Dupla Psicosocial está gestionando una alerta nueva de ${r.curso}.`);
        }
        alertasPrevias.current = r.alertas7d;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el resumen del curso.');
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarComunicados = useCallback(async () => {
    try {
      setComunicados(await funcionariosService.comunicados());
    } catch {
      // el resumen muestra el error de conexión
    }
  }, []);

  useEffect(() => {
    prepararAvisos();
    cargarResumen();
    cargarComunicados();
    const intervalo = setInterval(cargarResumen, INTERVALO_MS);
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') {
        cargarResumen();
        cargarComunicados();
      }
    });
    const canal = supabase
      ?.channel(`docente-movil-${Date.now()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comunicados' }, () => cargarComunicados())
      .subscribe();
    return () => {
      clearInterval(intervalo);
      sub.remove();
      if (canal) supabase?.removeChannel(canal);
    };
  }, [cargarResumen, cargarComunicados]);

  const publicar = async () => {
    if (!resumen?.curso || !titulo.trim() || !contenido.trim() || publicando) return;
    setPublicando(true);
    setError(null);
    try {
      await funcionariosService.publicarComunicado(titulo, contenido, resumen.curso);
      setTitulo('');
      setContenido('');
      setPublicado(`Publicado. Ya está en la app de ${resumen.curso} y de sus apoderados.`);
      setTimeout(() => setPublicado(null), 6000);
      cargarComunicados();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo publicar el comunicado.');
    } finally {
      setPublicando(false);
    }
  };

  const curso = resumen?.curso ?? user.curso ?? 'tu curso';
  const nombreCorto = user.nombre.replace(/^(Prof\.|Profesora|Profesor)\s+/i, '');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.appBar}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{nombreCorto.charAt(0)}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>
              {user.nombre}
            </Text>
            <Text style={styles.userSub} numberOfLines={1}>
              {user.cargo ?? 'Docente'} · Colegio Fénix
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={onLogout} style={styles.logout}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {aviso && (
        <View style={styles.aviso}>
          <Text style={styles.avisoText}>{aviso}</Text>
          <TouchableOpacity onPress={() => setAviso(null)} style={styles.avisoBoton}>
            <Text style={styles.avisoBotonText}>Entendido</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              cargarResumen();
              cargarComunicados();
            }}
          />
        }
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.heroTag}>RESUMEN ANÓNIMO · {curso.toUpperCase()}</Text>
          {cargando ? (
            <ActivityIndicator color={colors.white} style={{ marginVertical: 18 }} />
          ) : !resumen ? (
            <Text style={styles.heroSub}>Tu cuenta no tiene un curso asignado como profesor jefe.</Text>
          ) : (
            <View style={styles.grid}>
              <Metrica valor={resumen.casosEnAtencion} texto="casos que la Dupla está atendiendo" destacado={resumen.casosEnAtencion > 0} />
              <Metrica valor={resumen.alertas7d} texto="alertas en los últimos 7 días" />
              <Metrica valor={resumen.checkinsRojos7d} texto="check-ins en rojo (7 días)" />
              <Metrica valor={resumen.estudiantes} texto="estudiantes con Lumix" />
            </View>
          )}
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.privacyCard}>
          <Text style={styles.privacyTitle}>🔒 ¿Por qué no veo nombres?</Text>
          <Text style={styles.privacyText}>
            Por la Ley N° 21.430 y la Ley N° 19.628, las alertas y su contenido solo los ve la Dupla Psicosocial. Si un caso
            requiere tu apoyo, ellos te contactarán directamente.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📢 Comunicado a {curso}</Text>
          <Text style={styles.cardSub}>Llega en vivo a la app de los estudiantes y apoderados del curso.</Text>
          <TextInput
            style={styles.input}
            placeholder="Título"
            placeholderTextColor={colors.slate400}
            value={titulo}
            onChangeText={setTitulo}
            maxLength={120}
          />
          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder="Mensaje para el curso"
            placeholderTextColor={colors.slate400}
            value={contenido}
            onChangeText={setContenido}
            maxLength={2000}
            multiline
          />
          {publicado && <Text style={styles.ok}>{publicado}</Text>}
          <TouchableOpacity
            style={[styles.boton, (!titulo.trim() || !contenido.trim() || !resumen || publicando) && { opacity: 0.5 }]}
            disabled={!titulo.trim() || !contenido.trim() || !resumen || publicando}
            onPress={publicar}
          >
            {publicando ? <ActivityIndicator color={colors.white} /> : <Text style={styles.botonText}>Publicar comunicado</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📬 Comunicados recientes</Text>
          {comunicados.length === 0 ? (
            <Text style={styles.cardSub}>No hay comunicados.</Text>
          ) : (
            comunicados.map((c) => (
              <View key={c.id} style={styles.comunicado}>
                <Text style={styles.comunicadoTitulo}>{c.titulo}</Text>
                <Text style={styles.comunicadoTexto} numberOfLines={3}>
                  {c.contenido}
                </Text>
                <Text style={styles.comunicadoMeta}>
                  {c.remitente} · {c.alcance === 'curso' ? c.cursoDestino : 'Todo el colegio'} ·{' '}
                  {new Date(c.creadoEn).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metrica({ valor, texto, destacado }: { valor: number; texto: string; destacado?: boolean }) {
  return (
    <View style={[styles.metrica, destacado && styles.metricaDestacada]}>
      <Text style={styles.metricaValor}>{valor}</Text>
      <Text style={styles.metricaTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate100 },
  appBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.slate200 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.teal600, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  userName: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  userSub: { fontSize: 11, color: colors.slate500 },
  logout: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: colors.slate100 },
  logoutText: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  aviso: { backgroundColor: colors.teal700, paddingVertical: 10, paddingHorizontal: 16 },
  avisoText: { color: colors.white, fontWeight: '700', fontSize: 12, textAlign: 'center' },
  avisoBoton: { alignSelf: 'center', marginTop: 8, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)' },
  avisoBotonText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: { backgroundColor: colors.teal700, borderRadius: 24, padding: 18 },
  heroTag: { fontSize: 10, fontWeight: '800', color: colors.teal100, letterSpacing: 0.6 },
  heroSub: { fontSize: 13, color: colors.white, marginTop: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  metrica: { width: '48%', flexGrow: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, padding: 12 },
  metricaDestacada: { backgroundColor: 'rgba(251,191,36,0.3)' },
  metricaValor: { fontSize: 28, fontWeight: '900', color: colors.white },
  metricaTexto: { fontSize: 11, color: colors.teal100, marginTop: 2 },
  error: { color: colors.rose700, backgroundColor: colors.rose50, padding: 10, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  privacyCard: { backgroundColor: colors.white, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: colors.slate200 },
  privacyTitle: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  privacyText: { fontSize: 12, color: colors.slate600, marginTop: 4, lineHeight: 17 },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  cardSub: { fontSize: 12, color: colors.slate500 },
  input: { backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: colors.slate900 },
  ok: { fontSize: 12, fontWeight: '700', color: colors.emerald700 },
  boton: { backgroundColor: colors.teal600, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  botonText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  comunicado: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.slate100, gap: 3 },
  comunicadoTitulo: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  comunicadoTexto: { fontSize: 12, color: colors.slate600, lineHeight: 17 },
  comunicadoMeta: { fontSize: 11, color: colors.slate400 },
});
