# Lumix Convivencia Escolar — Proyecto 1: App Móvil (Expo SDK 57)

Aplicación móvil multiplataforma desarrollada en **React Native con Expo SDK 57** para **Estudiantes** y **Apoderados** del Colegio Fénix (Valparaíso, Chile).

## Responsabilidades Exclusivas
- Interfaz nativa de la Mascota Virtual **"Lumix el Hipopótamo"** (`react-native-svg`).
- Control del estado: Energía/Alimento (0-100%), Felicidad/Ánimo (0-100%), Nivel, XP y Monedas virtuales no monetizables.
- **Semáforo Emocional Diario**: Check-in escolar en 3 toques con SLA inferior a 45 segundos.
- **Botón de Alerta Socioemocional**: "🚨 Necesito hablar con alguien" con despacho de tickets en tiempo real hacia la Dupla Psicosocial (< 2s) y líneas de emergencia en Chile (Salud Responde 600 360 7777, Línea Libre 1515).
- **Portal Apoderado**: Visualización del bienestar de su pupilo sin invadir su intimidad (cumplimiento Ley N° 21.430).
- **Login por RUT**: Autenticación contra el padrón escolar sin requerir correos electrónicos a menores de edad.

## Instrucciones de Ejecución Local
```bash
cd lumix-mobile
npm install
npx expo start
```
- Presiona `a` para abrir en emulador Android.
- Presiona `i` para abrir en simulador iOS.
- Presiona `w` para abrir en Expo Web.
