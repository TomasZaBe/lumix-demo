# Lumix Convivencia Escolar — App Móvil (Expo SDK 58)

App Android/iOS en **React Native con Expo SDK 58** para **Estudiantes** y **Apoderados** del Colegio Fénix. Es un proyecto independiente del portal web (`../lumix-web`): comparten solo la base de datos en **Supabase**.

## Qué incluye
- **Login por RUT** (sin correo para menores) con Supabase Auth; la sesión se guarda cifrada en el dispositivo (`expo-secure-store`).
- **Mascota Lumix** (`react-native-svg`): energía, ánimo, XP, niveles, monedas y accesorios. Duerme si su energía baja mucho.
- **Semáforo emocional diario** en 3 pasos (< 45 s). El color, la situación y el curso se guardan en Supabase y solo los ve Convivencia Escolar; la nota personal queda en el dispositivo. La racha y las recompensas cuentan una vez al día.
- **Botón de Alerta** "🚨 Necesito hablar con alguien": envía un ticket a la Dupla Psicosocial, que lo recibe en vivo en el portal web (Supabase Realtime). Si el envío falla, lo dice y muestra las líneas de ayuda (con llamada directa); nunca finge que la alerta llegó.
- **Chat con Lumix** (Gemini en el servidor). Si el mensaje tiene señales de riesgo, sugiere el Botón de Alerta, incluso si el servidor no responde.
- **Respiración 4-7-8, Pomodoro y consejos**, **tienda de accesorios** y **comunicados** unidireccionales del colegio, que llegan en vivo desde el portal web.
- **Vista del apoderado**: estado general de la mascota de su pupilo, sin notas privadas.
- Cada estudiante tiene su propia mascota y tienda, guardadas bajo su RUT con AsyncStorage.

## Configuración (`.env.local`)
Copiar `lumix-mobile/.env.example` como `lumix-mobile/.env.local` y completar:
```
EXPO_PUBLIC_SUPABASE_URL=https://<proyecto>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```
Son los mismos datos que usa el portal web (Supabase → Project Settings → API Keys → *Publishable key*). Al compilar el APK quedan incluidos en la app.

## Cómo probarla en un celular Android
Necesitas el computador y el celular **en la misma red Wi-Fi**, y la app **Expo Go** (Play Store) en el celular.

1. Solo para el chat con Lumix (Gemini), levanta el servidor en la raíz del repositorio. Alertas, semáforo y comunicados van directo a Supabase y no lo necesitan:
   ```bash
   npm install
   npm run dev
   ```
2. En otra terminal, levanta la app:
   ```bash
   cd lumix-mobile
   npm install
   npx expo start
   ```
3. Escanea el código QR que aparece con Expo Go.

La app encuentra sola el servidor del chat: usa la IP del computador que corre `expo start` y el puerto 3000. Para usar otra dirección, define `EXPO_PUBLIC_API_URL` (por ejemplo `EXPO_PUBLIC_API_URL=http://192.168.1.50:3000`).

Si Windows pregunta si permite que Node.js acceda a la red, hay que permitirlo; si no, el celular no puede conectarse.

## APK instalable (sin Expo Go)
El APK necesita internet para Supabase (login, alertas, semáforo y comunicados). El chat con Lumix además necesita el servidor (`npm run dev` en la raíz) en un computador de la misma red Wi-Fi.
En la pantalla de login, **⚙️ Servidor → Cambiar** permite escribir la IP de ese computador y probar la conexión
(la IP cambia según la red, así que conviene revisarla antes de cada presentación).

Para compilarlo en Windows (requiere JDK 17 y el Android SDK con sus licencias aceptadas):
1. Copiar `lumix-mobile` a una carpeta corta fuera de OneDrive (por ejemplo `C:\Users\<usuario>\lumix-apk`) y ejecutar `npm ci`.
2. `npx expo prebuild --platform android`
3. En `android\`: `gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a`
4. El APK queda en `android\app\build\outputs\apk\release\app-release.apk`.

`EXPO_PUBLIC_API_URL` al compilar define la dirección del servidor por defecto. El APK se firma con la clave de
desarrollo de Expo: sirve para instalarlo directamente, no para publicarlo en Play Store.

## Otros comandos
- `npm run web`: abre la app en el navegador (el servidor acepta llamadas desde `http://localhost:8081`).
- `npm run typecheck`: revisa los tipos de TypeScript.

## Cuentas de demostración
La pantalla de login tiene accesos de un toque. El resto de las cuentas están en `src/services/authService.ts`.
