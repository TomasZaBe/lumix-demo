/**
 * [APP MÓVIL - Expo SDK 58] Avisos para funcionarios (Dupla Psicosocial y docentes)
 * Ruta: lumix-mobile/src/notificaciones.ts
 *
 * Notificaciones LOCALES: las genera la propia app cuando Supabase Realtime le avisa de algo nuevo.
 * Llegan mientras la app está abierta o en segundo plano reciente. Con la app cerrada del todo
 * harían falta notificaciones push (Firebase), que quedan como siguiente etapa.
 *
 * Privacidad: el texto de la notificación nunca lleva el nombre ni el motivo del estudiante,
 * porque se ve en la pantalla bloqueada del celular.
 */

import { Platform, Vibration } from 'react-native';
import * as Notifications from 'expo-notifications';

const CANAL = 'alertas-convivencia';
const PATRON = [0, 400, 200, 400];
let preparado = false;

export async function prepararAvisos(): Promise<void> {
  if (Platform.OS === 'web' || preparado) return;
  preparado = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Alertas de Convivencia Escolar',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: PATRON,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      });
    }
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') await Notifications.requestPermissionsAsync();
  } catch {
    // Sin permiso o sin módulo nativo: queda el aviso dentro de la app y la vibración
  }
}

export async function avisar(titulo: string, cuerpo: string): Promise<void> {
  Vibration.vibrate(PATRON);
  if (Platform.OS === 'web') return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo, sound: true },
      trigger: Platform.OS === 'android' ? { channelId: CANAL } : null,
    });
  } catch {
    // Si el sistema no deja mostrarla, el aviso dentro de la app sigue funcionando
  }
}
