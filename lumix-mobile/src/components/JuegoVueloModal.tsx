/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/src/components/JuegoVueloModal.tsx
 *
 * Mini-juego "Lumix Vuela": cada toque impulsa a Lumix hacia arriba; hay que pasar entre los lápices
 * sin chocar. La física está en games/juegos.ts; aquí solo se dibuja con Views (liviano en Android).
 */

import React, { memo, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Sheet } from './Sheet';
import { mockService, LumixState } from '../services/mockService';
import { MUNDO, EstadoVuelo, crearVuelo, aletear, avanzarVuelo, FRASES_VUELO, premiosRestantes } from '../games/juegos';
import { colors } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onStateChange: (state: LumixState) => void;
}

// Lumix en versión pequeña (mismo dibujo que la mascota, sin accesorios)
const LumixVolador = memo(function LumixVolador({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="40 50 160 180">
      <Ellipse cx="72" cy="74" rx="14" ry="16" fill="#6366F1" />
      <Ellipse cx="168" cy="74" rx="14" ry="16" fill="#6366F1" />
      <Path d="M65 110 C65 65, 175 65, 175 110 C175 140, 65 140, 65 110 Z" fill="#6366F1" />
      <Path d="M58 130 C45 180, 50 220, 85 225 C110 228, 130 228, 155 225 C190 220, 195 180, 182 130 Z" fill="#4F46E5" />
      <Ellipse cx="120" cy="185" rx="42" ry="32" fill="#C7D2FE" />
      <Ellipse cx="120" cy="142" rx="60" ry="36" fill="#A5B4FC" />
      <Circle cx="102" cy="132" r="6" fill="#3730A3" />
      <Circle cx="138" cy="132" r="6" fill="#3730A3" />
      <Ellipse cx="95" cy="95" rx="9" ry="10" fill="#1E1B4B" />
      <Ellipse cx="145" cy="95" rx="9" ry="10" fill="#1E1B4B" />
      <Circle cx="98" cy="91" r="3.5" fill="#FFFFFF" />
      <Circle cx="148" cy="91" r="3.5" fill="#FFFFFF" />
      <Ellipse cx="76" cy="116" rx="9" ry="6" fill="#F472B6" opacity={0.7} />
      <Ellipse cx="164" cy="116" rx="9" ry="6" fill="#F472B6" opacity={0.7} />
    </Svg>
  );
});

// Lápiz dibujado con Views: cuerpo amarillo, punta de madera y grafito (triángulos con bordes)
function Lapiz({ x, y, alto, haciaAbajo, s }: { x: number; y: number; alto: number; haciaAbajo: boolean; s: number }) {
  const ancho = MUNDO.anchoLapiz * s;
  const punta = 26 * s;
  const cuerpo = Math.max(0, alto * s - punta);
  const triangulo = (base: number, altura: number, color: string) => ({
    width: 0,
    height: 0,
    borderLeftWidth: base / 2,
    borderRightWidth: base / 2,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    ...(haciaAbajo ? { borderTopWidth: altura, borderTopColor: color } : { borderBottomWidth: altura, borderBottomColor: color }),
  });
  const piezaCuerpo = (
    <View key="cuerpo" style={[styles.lapizCuerpo, { width: ancho, height: cuerpo }]}>
      <View style={[styles.lapizFranja, { width: ancho / 3 }]} />
    </View>
  );
  // Punta: triángulo de madera completo y, encima, el grafito en el extremo (triángulo semejante más chico)
  const piezaPunta = (
    <View key="punta" style={{ width: ancho, height: punta }}>
      <View style={triangulo(ancho, punta, '#F5D0A9')} />
      <View
        style={[
          triangulo(ancho * 0.34, punta * 0.34, '#334155'),
          { position: 'absolute', left: ancho * 0.33, top: haciaAbajo ? punta * 0.66 : 0 },
        ]}
      />
    </View>
  );
  return (
    <View style={{ position: 'absolute', left: x * s, top: y * s, width: ancho, alignItems: 'center' }}>
      {haciaAbajo ? [piezaCuerpo, piezaPunta] : [piezaPunta, piezaCuerpo]}
    </View>
  );
}

export default function JuegoVueloModal({ visible, onClose, onStateChange }: Props) {
  const [ancho, setAncho] = useState(0);
  const [juego, setJuego] = useState<EstadoVuelo>(crearVuelo);
  const estado = useRef<EstadoVuelo>(juego);
  const [resultado, setResultado] = useState<{ mensaje: string; record: boolean; frase: string } | null>(null);
  const [restantes, setRestantes] = useState(0);

  const reiniciar = () => {
    estado.current = crearVuelo();
    setJuego(estado.current);
    setResultado(null);
    setRestantes(premiosRestantes(mockService.getLumixState().juegos, 'vuelo'));
  };

  useEffect(() => {
    if (visible) reiniciar();
  }, [visible]);

  // Ciclo del juego: un paso de física por cuadro mientras la ventana está abierta
  useEffect(() => {
    if (!visible) return;
    let cuadro = 0;
    let anterior = 0;
    const paso = (t: number) => {
      const dt = anterior ? (t - anterior) / 1000 : 0;
      anterior = t;
      const previo = estado.current;
      const siguiente = avanzarVuelo(previo, dt);
      estado.current = siguiente;
      if (siguiente !== previo) setJuego(siguiente);
      if (previo.fase === 'jugando' && siguiente.fase === 'fin') {
        const res = mockService.registrarJuego('vuelo', siguiente.puntaje);
        onStateChange(res.state);
        setRestantes(premiosRestantes(res.state.juegos, 'vuelo'));
        setResultado({ mensaje: res.message, record: res.record, frase: FRASES_VUELO[Math.floor(Math.random() * FRASES_VUELO.length)] });
      }
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [visible, onStateChange]);

  const tocar = () => {
    estado.current = aletear(estado.current);
    setJuego(estado.current);
  };

  const s = ancho / MUNDO.ancho;
  const tamLumix = MUNDO.lumixRadio * 3 * s;
  const giro = Math.max(-25, Math.min(70, juego.vy / 9));
  const record = mockService.getLumixState().juegos?.recordVuelo ?? 0;

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      icon="🎈"
      iconBg={colors.sky100}
      title="Lumix Vuela"
      subtitle="Toca para volar y pasa entre los lápices"
      scroll={false}
    >
      <View style={styles.cuerpo}>
        <View style={styles.infoFila}>
          <Text style={styles.info}>🏆 Récord: {record}</Text>
          <Text style={styles.info}>{restantes > 0 ? `🎁 Premios hoy: ${restantes}` : '🎁 Premios de hoy listos'}</Text>
        </View>

        <View onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)} style={{ width: '100%' }}>
          {ancho > 0 && (
            <View
              // Responder de RN: reacciona apenas se toca (sin esperar a soltar), con dedo o mouse
              onStartShouldSetResponder={() => true}
              onResponderGrant={tocar}
              style={[styles.cielo, { height: MUNDO.alto * s }]}
              accessibilityLabel="Hacer volar a Lumix"
            >
              <Text style={[styles.nube, { left: 30 * s, top: 50 * s, fontSize: 30 * s }]}>☁️</Text>
              <Text style={[styles.nube, { left: 190 * s, top: 110 * s, fontSize: 24 * s }]}>☁️</Text>
              <Text style={[styles.nube, { left: 110 * s, top: 250 * s, fontSize: 20 * s }]}>☁️</Text>

              {juego.lapices.map((l) => (
                <React.Fragment key={l.id}>
                  <Lapiz x={l.x} y={0} alto={l.huecoY} haciaAbajo s={s} />
                  <Lapiz x={l.x} y={l.huecoY + MUNDO.hueco} alto={MUNDO.suelo - l.huecoY - MUNDO.hueco} haciaAbajo={false} s={s} />
                </React.Fragment>
              ))}

              <View style={[styles.suelo, { top: MUNDO.suelo * s, height: (MUNDO.alto - MUNDO.suelo) * s }]} />

              <View
                style={{
                  position: 'absolute',
                  left: MUNDO.lumixX * s - tamLumix / 2,
                  top: juego.y * s - tamLumix / 2,
                  transform: [{ rotate: `${juego.fase === 'listo' ? 0 : giro}deg` }],
                }}
              >
                <LumixVolador size={tamLumix} />
              </View>

              {juego.fase !== 'listo' && <Text style={[styles.puntaje, { fontSize: 40 * s }]}>{juego.puntaje}</Text>}

              {juego.fase === 'listo' && (
                <View style={styles.aviso} pointerEvents="none">
                  <Text style={styles.avisoTitulo}>Toca la pantalla para volar</Text>
                  <Text style={styles.avisoTexto}>Cada lápiz que pasas suma 1 punto</Text>
                </View>
              )}

              {juego.fase === 'fin' && resultado && (
                <View style={styles.fin}>
                  <Text style={styles.finTitulo}>{resultado.record ? '🏆 ¡Nuevo récord!' : '¡Buen vuelo!'}</Text>
                  <Text style={styles.finPuntaje}>{juego.puntaje} {juego.puntaje === 1 ? 'lápiz' : 'lápices'}</Text>
                  <Text style={styles.finFrase}>{resultado.frase}</Text>
                  <Text style={styles.finPremio}>{resultado.mensaje}</Text>
                  <TouchableOpacity style={styles.boton} onPress={reiniciar}>
                    <Text style={styles.botonTexto}>Jugar de nuevo</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  cuerpo: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  infoFila: { flexDirection: 'row', justifyContent: 'space-between' },
  info: { fontSize: 11, fontWeight: '700', color: colors.slate600 },
  cielo: { width: '100%', backgroundColor: '#BAE6FD', borderRadius: 20, overflow: 'hidden' },
  nube: { position: 'absolute', opacity: 0.9 },
  suelo: { position: 'absolute', left: 0, right: 0, backgroundColor: '#4ADE80', borderTopWidth: 4, borderTopColor: '#16A34A' },
  lapizCuerpo: { backgroundColor: '#FACC15', borderLeftWidth: 2, borderRightWidth: 2, borderColor: '#CA8A04', alignItems: 'center' },
  lapizFranja: { flex: 1, backgroundColor: '#FDE047' },
  puntaje: { position: 'absolute', top: 12, alignSelf: 'center', fontWeight: '900', color: colors.white, textShadowColor: 'rgba(30,27,75,0.35)', textShadowRadius: 4 },
  aviso: { position: 'absolute', top: '62%', alignSelf: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 16 },
  avisoTitulo: { fontSize: 14, fontWeight: '800', color: colors.indigo700 },
  avisoTexto: { fontSize: 11, color: colors.slate600, marginTop: 2 },
  fin: { position: 'absolute', left: 20, right: 20, top: '22%', alignItems: 'center', backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 6, borderWidth: 1, borderColor: colors.indigo100 },
  finTitulo: { fontSize: 16, fontWeight: '900', color: colors.indigo700 },
  finPuntaje: { fontSize: 26, fontWeight: '900', color: colors.slate800 },
  finFrase: { fontSize: 12, color: colors.slate600, textAlign: 'center' },
  finPremio: { fontSize: 11, fontWeight: '700', color: colors.emerald700, textAlign: 'center' },
  boton: { marginTop: 4, backgroundColor: colors.indigo600, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
  botonTexto: { color: colors.white, fontWeight: '800', fontSize: 13 },
});
