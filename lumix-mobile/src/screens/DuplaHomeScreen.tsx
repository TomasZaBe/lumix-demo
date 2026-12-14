/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/screens/DuplaHomeScreen.tsx
 *
 * Pantalla de la Dupla Psicosocial / Convivencia Escolar en el celular:
 * - Alertas del Botón de Alerta en tiempo real (Supabase Realtime), con vibración y notificación
 * - Acuse de recibo automático, "Atender" y "Resolver con nota" desde el celular
 * - Check-ins en rojo de los últimos 7 días
 * La bitácora completa del caso sigue en el Portal Web.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MobileUser } from '../services/authService';
import { AlertaDupla, CheckinRojo, EstadoAlerta, folioTexto, funcionariosService } from '../services/funcionariosService';
import { supabase } from '../supabase';
import { avisar, prepararAvisos } from '../notificaciones';
import { colors } from '../theme';

interface Props {
  user: MobileUser;
  onLogout: () => void;
}

type Conexion = 'conectando' | 'en_vivo' | 'sin_conexion';

const FILTROS: Array<{ id: EstadoAlerta | 'abiertas'; texto: string }> = [
  { id: 'abiertas', texto: 'Abiertas' },
  { id: 'pendiente', texto: 'Pendientes' },
  { id: 'en_atencion', texto: 'En atención' },
  { id: 'resuelto', texto: 'Resueltas' },
];

const ESTADO_TEXTO: Record<EstadoAlerta, string> = {
  pendiente: 'Pendiente',
  en_atencion: 'En atención',
  resuelto: 'Resuelta',
};

function hace(iso: string): string {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  return new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
}

export default function DuplaHomeScreen({ user, onLogout }: Props) {
  const [alertas, setAlertas] = useState<AlertaDupla[]>([]);
  const [checkins, setCheckins] = useState<CheckinRojo[]>([]);
  const [filtro, setFiltro] = useState<EstadoAlerta | 'abiertas'>('abiertas');
  const [abierta, setAbierta] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const [conexion, setConexion] = useState<Conexion>('conectando');
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [reintento, setReintento] = useState(0);
  const avisoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cargar = useCallback(async () => {
    try {
      const [a, c] = await Promise.all([funcionariosService.alertas(), funcionariosService.checkinsRojos()]);
      setAlertas(a);
      setCheckins(c);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las alertas.');
    } finally {
      setCargando(false);
    }
  }, []);

  const mostrarAviso = (texto: string) => {
    setAviso(texto);
    clearTimeout(avisoTimer.current);
    avisoTimer.current = setTimeout(() => setAviso(null), 8000);
  };

  useEffect(() => {
    prepararAvisos();
  }, []);

  // Tiempo real: cada alerta nueva llega por WebSocket; al volver a la app se actualiza y reconecta
  useEffect(() => {
    cargar();
    if (!supabase) return;
    let reintentoTimer: ReturnType<typeof setTimeout> | undefined;
    const canal = supabase
      .channel(`dupla-movil-${Date.now()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets_alerta' }, async (payload) => {
        if (payload.eventType === 'INSERT') {
          const fila = payload.new as { id: string; folio: number; prioridad?: string; recibido_en?: string | null };
          if (!fila.recibido_en) funcionariosService.marcarRecibido(fila.id).catch(() => undefined);
          const folio = folioTexto(fila.folio);
          mostrarAviso(`🚨 Nueva alerta ${folio}`);
          // Sin nombre ni motivo: la notificación se ve en la pantalla bloqueada
          avisar('🚨 Nueva alerta socioemocional', `${folio} · Prioridad ${fila.prioridad ?? 'Crítica'} · Abre Lumix para atenderla`);
        }
        cargar();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'checkins_emocionales' }, (payload) => {
        if ((payload.new as { color?: string }).color !== 'rojo') return;
        mostrarAviso('🔴 Nuevo check-in en rojo');
        avisar('🔴 Check-in en rojo', 'Un estudiante marcó rojo en su semáforo de ánimo.');
        cargar();
      })
      .subscribe((estado) => {
        if (estado === 'SUBSCRIBED') {
          setConexion('en_vivo');
          cargar();
        } else if (estado === 'CHANNEL_ERROR' || estado === 'TIMED_OUT' || estado === 'CLOSED') {
          setConexion('sin_conexion');
          clearTimeout(reintentoTimer);
          reintentoTimer = setTimeout(() => supabase?.auth.getSession().finally(() => setReintento((n) => n + 1)), 5000);
        }
      });

    const sub = AppState.addEventListener('change', (estado) => {
      if (estado !== 'active') return;
      cargar();
      if (canal.state !== 'joined' && canal.state !== 'joining') setReintento((n) => n + 1);
    });

    return () => {
      clearTimeout(reintentoTimer);
      clearTimeout(avisoTimer.current);
      sub.remove();
      supabase?.removeChannel(canal);
    };
  }, [cargar, reintento]);

  const ejecutar = async (accion: () => Promise<void>) => {
    setGuardando(true);
    setError(null);
    try {
      await accion();
      setNota('');
      await cargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const visibles = alertas.filter((a) => (filtro === 'abiertas' ? a.estado !== 'resuelto' : a.estado === filtro));
  const cuenta = (f: EstadoAlerta | 'abiertas') =>
    alertas.filter((a) => (f === 'abiertas' ? a.estado !== 'resuelto' : a.estado === f)).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.appBar}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.nombre.replace(/^(Psicóloga|Psicólogo)\s+/i, '').charAt(0)}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.userName} numberOfLines={1}>
              {user.nombre}
            </Text>
            <Text style={styles.userSub} numberOfLines={1}>
              {user.cargo ?? 'Dupla Psicosocial'}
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
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={false} onRefresh={cargar} />}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.rowBetween}>
            <Text style={styles.heroTag}>CONSOLA MÓVIL · CONVIVENCIA ESCOLAR</Text>
            <View style={[styles.estado, conexion === 'en_vivo' ? styles.estadoVivo : styles.estadoOff]}>
              <Text style={styles.estadoText}>
                {conexion === 'en_vivo' ? '● En vivo' : conexion === 'conectando' ? '○ Conectando' : '○ Reconectando'}
              </Text>
            </View>
          </View>
          <Text style={styles.heroNum}>{cuenta('abiertas')}</Text>
          <Text style={styles.heroSub}>
            {cuenta('abiertas') === 1 ? 'alerta abierta' : 'alertas abiertas'} · {cuenta('pendiente')} sin atender
          </Text>
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {FILTROS.map((f) => (
            <TouchableOpacity key={f.id} style={[styles.chip, filtro === f.id && styles.chipActivo]} onPress={() => setFiltro(f.id)}>
              <Text style={[styles.chipText, filtro === f.id && styles.chipTextActivo]}>
                {f.texto} ({cuenta(f.id)})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {cargando ? (
          <ActivityIndicator color={colors.indigo600} style={{ marginVertical: 24 }} />
        ) : visibles.length === 0 ? (
          <Text style={styles.vacio}>No hay alertas en esta lista. 🌿</Text>
        ) : (
          visibles.map((a) => {
            const expandida = abierta === a.id;
            return (
              <View key={a.id} style={[styles.alerta, a.estado === 'pendiente' && styles.alertaPendiente]}>
                {/* Solo la cabecera abre y cierra la tarjeta: así escribir la nota no la colapsa */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  accessibilityLabel={`${expandida ? 'Cerrar' : 'Abrir'} alerta ${a.folio}`}
                  onPress={() => {
                    setAbierta(expandida ? null : a.id);
                    setNota('');
                  }}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.folio}>
                      {a.folio} · {a.prioridad}
                    </Text>
                    <Text style={[styles.badge, styles[`badge_${a.estado}`]]}>{ESTADO_TEXTO[a.estado]}</Text>
                  </View>
                  <Text style={styles.alertaNombre}>{a.estudiante}</Text>
                  <Text style={styles.alertaSub}>
                    {a.curso} · {hace(a.creadoEn)}
                    {a.atendidoPor ? ` · ${a.atendidoPor}` : ''}
                  </Text>
                </TouchableOpacity>

                {expandida && (
                  <View style={styles.detalle}>
                    <Text style={styles.detalleLabel}>Motivo informado por el estudiante</Text>
                    <Text style={styles.motivo}>{a.motivo}</Text>
                    <Text style={styles.detalleMeta}>
                      RUT {a.rut} · Recibida {a.recibidoEn ? new Date(a.recibidoEn).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </Text>

                    {a.estado === 'pendiente' && (
                      <TouchableOpacity
                        style={[styles.boton, styles.botonAtender]}
                        disabled={guardando}
                        onPress={() => ejecutar(() => funcionariosService.atender(a.id))}
                      >
                        <Text style={styles.botonText}>🤝 Atender este caso</Text>
                      </TouchableOpacity>
                    )}

                    {/* Supabase exige pasar por "en atención" antes de resolver */}
                    {a.estado === 'en_atencion' && (
                      <>
                        <TextInput
                          style={styles.input}
                          placeholder="Nota de cierre (queda en la bitácora del caso)"
                          placeholderTextColor={colors.slate400}
                          value={nota}
                          onChangeText={setNota}
                          multiline
                          maxLength={2000}
                        />
                        <TouchableOpacity
                          style={[styles.boton, styles.botonResolver, (!nota.trim() || guardando) && { opacity: 0.5 }]}
                          disabled={!nota.trim() || guardando}
                          onPress={() => ejecutar(() => funcionariosService.resolver(a.id, nota))}
                        >
                          <Text style={styles.botonText}>✅ Resolver con esta nota</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    <Text style={styles.detalleMeta}>La bitácora completa del caso está en el Portal Web.</Text>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔴 Check-ins en rojo · últimos 7 días</Text>
          {checkins.length === 0 ? (
            <Text style={styles.cardSub}>Ningún estudiante marcó rojo esta semana.</Text>
          ) : (
            checkins.map((c) => (
              <View key={c.id} style={styles.checkin}>
                <View style={{ flexShrink: 1 }}>
                  <Text style={styles.checkinNombre}>{c.estudiante}</Text>
                  <Text style={styles.cardSub}>
                    {c.curso} · {c.subemocion}
                  </Text>
                </View>
                <Text style={styles.checkinHora}>{hace(c.creadoEn)}</Text>
              </View>
            ))
          )}
          <Text style={styles.privacy}>🛡️ La nota personal del check-in nunca sale del celular del estudiante.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate100 },
  appBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.slate200 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.rose600, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  userName: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
  userSub: { fontSize: 11, color: colors.slate500 },
  logout: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: colors.slate100 },
  logoutText: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  aviso: { backgroundColor: colors.rose600, paddingVertical: 10, paddingHorizontal: 16 },
  avisoText: { color: colors.white, fontWeight: '800', fontSize: 13, textAlign: 'center' },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: { backgroundColor: colors.slate900, borderRadius: 24, padding: 18 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  heroTag: { fontSize: 10, fontWeight: '800', color: colors.slate400, letterSpacing: 0.6, flexShrink: 1 },
  estado: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  estadoVivo: { backgroundColor: colors.emerald600 },
  estadoOff: { backgroundColor: colors.amber700 },
  estadoText: { fontSize: 10, fontWeight: '800', color: colors.white },
  heroNum: { fontSize: 40, fontWeight: '900', color: colors.white, marginTop: 8 },
  heroSub: { fontSize: 12, color: colors.slate300 },
  error: { color: colors.rose700, backgroundColor: colors.rose50, padding: 10, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  filtros: { gap: 8, paddingVertical: 2 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.slate200 },
  chipActivo: { backgroundColor: colors.indigo600, borderColor: colors.indigo600 },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.slate600 },
  chipTextActivo: { color: colors.white },
  vacio: { textAlign: 'center', color: colors.slate500, fontSize: 13, marginVertical: 18 },
  alerta: { backgroundColor: colors.white, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: colors.slate200 },
  alertaPendiente: { borderColor: colors.rose200, borderLeftWidth: 5, borderLeftColor: colors.rose600 },
  folio: { fontSize: 11, fontWeight: '800', color: colors.slate500 },
  badge: { fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  badge_pendiente: { backgroundColor: colors.rose100, color: colors.rose700 },
  badge_en_atencion: { backgroundColor: colors.amber100, color: colors.amber700 },
  badge_resuelto: { backgroundColor: colors.emerald100, color: colors.emerald700 },
  alertaNombre: { fontSize: 15, fontWeight: '800', color: colors.slate900, marginTop: 6 },
  alertaSub: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  detalle: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.slate100, gap: 8 },
  detalleLabel: { fontSize: 10, fontWeight: '800', color: colors.slate500, letterSpacing: 0.4 },
  motivo: { fontSize: 13, color: colors.slate800, lineHeight: 19, backgroundColor: colors.slate50, padding: 10, borderRadius: 12 },
  detalleMeta: { fontSize: 11, color: colors.slate500 },
  input: { backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200, borderRadius: 12, padding: 10, fontSize: 13, color: colors.slate900, minHeight: 64, textAlignVertical: 'top' },
  boton: { borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  botonAtender: { backgroundColor: colors.amber500 },
  botonResolver: { backgroundColor: colors.emerald600 },
  botonText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 8, marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  cardSub: { fontSize: 12, color: colors.slate500 },
  checkin: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.slate100, gap: 8 },
  checkinNombre: { fontSize: 13, fontWeight: '700', color: colors.slate800 },
  checkinHora: { fontSize: 11, color: colors.slate500 },
  privacy: { fontSize: 11, color: colors.slate500, marginTop: 4 },
});
