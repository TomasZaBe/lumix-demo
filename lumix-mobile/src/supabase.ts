/**
 * [APP MÓVIL - Expo SDK 58] Cliente de Supabase (Auth + PostgreSQL con RLS)
 * Ruta: lumix-mobile/src/supabase.ts
 *
 * Si se definen EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (archivo .env.local de
 * lumix-mobile o variables al compilar el APK), el login y las alertas usan Supabase.
 * Sin ellas, la app funciona con el padrón local y el servidor de la demo (server.ts).
 *
 * La sesión (token) se guarda cifrada en el dispositivo con expo-secure-store (Keystore de Android).
 * SecureStore admite ~2 KB por valor, así que la sesión se divide en trozos.
 */

import 'react-native-url-polyfill/auto';
import { AppState, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseHabilitado = Boolean(url && key);

const TROZO = 1800;
// SecureStore solo acepta letras, números y . - _ en las claves
const claveSegura = (k: string) => k.replace(/[^A-Za-z0-9._-]/g, '_');

const almacenSeguro = {
  async getItem(k: string): Promise<string | null> {
    const base = claveSegura(k);
    const cantidad = await SecureStore.getItemAsync(`${base}__n`);
    if (!cantidad) return null;
    const partes: string[] = [];
    for (let i = 0; i < Number(cantidad); i++) {
      const parte = await SecureStore.getItemAsync(`${base}__${i}`);
      if (parte === null) return null;
      partes.push(parte);
    }
    return partes.join('');
  },
  async setItem(k: string, valor: string): Promise<void> {
    const base = claveSegura(k);
    await this.removeItem(k);
    const total = Math.ceil(valor.length / TROZO) || 1;
    for (let i = 0; i < total; i++) {
      await SecureStore.setItemAsync(`${base}__${i}`, valor.slice(i * TROZO, (i + 1) * TROZO));
    }
    await SecureStore.setItemAsync(`${base}__n`, String(total));
  },
  async removeItem(k: string): Promise<void> {
    const base = claveSegura(k);
    const cantidad = await SecureStore.getItemAsync(`${base}__n`);
    for (let i = 0; i < Number(cantidad ?? 0); i++) {
      await SecureStore.deleteItemAsync(`${base}__${i}`);
    }
    await SecureStore.deleteItemAsync(`${base}__n`);
  },
};

// En la versión web de Expo (navegador) no hay SecureStore: se usa localStorage
const almacenWeb = {
  getItem: async (k: string) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(k)),
  setItem: async (k: string, v: string) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem(k, v);
  },
  removeItem: async (k: string) => {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(k);
  },
};

export const supabase: SupabaseClient | null = supabaseHabilitado
  ? createClient(url!, key!, {
      auth: {
        storage: Platform.OS === 'web' ? almacenWeb : almacenSeguro,
        storageKey: 'lumix-app-movil',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Renueva el token solo mientras la app está en primer plano (recomendación de Supabase para React Native)
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

// Los menores no entregan correo: la cuenta interna se deriva del RUT (21.849.201-0 → 218492010@lumix-demo.cl)
export function correoDesdeRut(rut: string): string {
  return `${rut.replace(/[^0-9kK]/g, '').toLowerCase()}@lumix-demo.cl`;
}

export function mensajeError(error: unknown): string {
  const msg = (error as { message?: string })?.message ?? String(error);
  if (/Invalid login credentials/i.test(msg)) return 'RUT o contraseña incorrectos.';
  if (/Network request failed|Failed to fetch|fetch failed/i.test(msg)) return 'Sin conexión a internet.';
  return msg;
}
