/**
 * Configuración de conexión con el servidor Lumix (server.ts en la raíz del repositorio).
 *
 * La clave de Gemini y los tickets viven en el servidor, nunca dentro de la app.
 * La dirección del servidor se elige en este orden:
 * 1. La que el usuario guardó en la pantalla de login (útil en el APK: la IP del PC cambia según la red Wi-Fi)
 * 2. EXPO_PUBLIC_API_URL, si se definió al compilar
 * 3. La IP del computador que corre `expo start` (la que usa Expo Go) con el puerto 3000
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const PUERTO_SERVIDOR = 3000;
const SERVIDOR_KEY = 'lumix_servidor_api';

let servidorGuardado: string | null = null;

export async function cargarServidorGuardado() {
  try {
    servidorGuardado = await AsyncStorage.getItem(SERVIDOR_KEY);
  } catch {
    servidorGuardado = null;
  }
}

// Acepta "192.168.1.50", "192.168.1.50:3000" o una URL completa (http/https)
export function normalizarServidor(texto: string): string {
  let url = texto.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(url)) {
    const tienePuerto = /:\d+$/.test(url);
    url = `http://${url}${tienePuerto ? '' : `:${PUERTO_SERVIDOR}`}`;
  }
  return url;
}

// Guarda la dirección elegida; con texto vacío vuelve a la dirección automática
export async function guardarServidor(texto: string) {
  const limpio = texto.trim();
  servidorGuardado = limpio ? normalizarServidor(limpio) : null;
  try {
    if (servidorGuardado) await AsyncStorage.setItem(SERVIDOR_KEY, servidorGuardado);
    else await AsyncStorage.removeItem(SERVIDOR_KEY);
  } catch {
    // sin almacenamiento: queda solo para esta sesión
  }
}

export function apiBaseUrl(): string {
  if (servidorGuardado) return servidorGuardado;

  const desdeEntorno = process.env.EXPO_PUBLIC_API_URL;
  if (desdeEntorno) return desdeEntorno.replace(/\/$/, '');

  // hostUri tiene la forma "192.168.1.20:8081" cuando la app corre en Expo Go
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:${PUERTO_SERVIDOR}`;
}

// fetch con tiempo límite, para no dejar al estudiante esperando si el servidor no responde
export async function fetchConTimeout(path: string, init: RequestInit, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${apiBaseUrl()}${path}`, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Comprueba que el servidor responde (para el botón "Probar conexión")
export async function probarServidor(): Promise<boolean> {
  try {
    const res = await fetchConTimeout('/api/metrics/school', { method: 'GET' }, 5000);
    return res.ok;
  } catch {
    return false;
  }
}
