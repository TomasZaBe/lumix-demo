/**
 * [APP MÓVIL - Expo SDK 58]
 * Ruta: lumix-mobile/App.tsx
 *
 * App Android/iOS de Lumix para Estudiantes, Apoderados y Funcionarios (Dupla Psicosocial y docentes).
 * Al abrir recupera la sesión guardada y activa al estudiante correcto
 * (el propio estudiante, o el pupilo si entró un apoderado) antes de mostrar su pantalla.
 */

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LoginScreen from './src/screens/LoginScreen';
import EstudianteHomeScreen from './src/screens/EstudianteHomeScreen';
import ApoderadoHomeScreen from './src/screens/ApoderadoHomeScreen';
import DuplaHomeScreen from './src/screens/DuplaHomeScreen';
import DocenteHomeScreen from './src/screens/DocenteHomeScreen';
import { authService, MobileUser } from './src/services/authService';
import { mockService } from './src/services/mockService';
import { cargarServidorGuardado } from './src/config';
import { colors } from './src/theme';

export default function App() {
  const [cargando, setCargando] = useState(true);
  const [user, setUser] = useState<MobileUser | null>(null);

  // Activa en mockService la mascota del estudiante que corresponde a la sesión
  const activarSesion = async (u: MobileUser) => {
    const rut = authService.rutEstudianteDe(u);
    const datosSesion =
      u.rol === 'estudiante' ? { nombre: u.nombre, curso: u.curso } : u.pupiloNombre ? { nombre: u.pupiloNombre, curso: u.pupiloCurso } : undefined;
    if (rut) await mockService.setStudentByRut(rut, datosSesion);
    setUser(u);
  };

  useEffect(() => {
    (async () => {
      await cargarServidorGuardado();
      const session = await authService.restoreSession();
      if (session) await activarSesion(session);
      setCargando(false);
    })();
  }, []);

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={user ? 'dark' : 'light'} />
      {cargando ? (
        <View style={styles.loading}>
          <Text style={styles.loadingEmoji}>🦛</Text>
          <ActivityIndicator color={colors.white} />
        </View>
      ) : !user ? (
        <LoginScreen onLogin={activarSesion} />
      ) : user.rol === 'estudiante' ? (
        // key: al cambiar de estudiante se crea una pantalla nueva con su propio estado
        <EstudianteHomeScreen key={user.rut} onLogout={logout} />
      ) : user.rol === 'convivencia' ? (
        <DuplaHomeScreen key={user.rut} user={user} onLogout={logout} />
      ) : user.rol === 'docente' ? (
        <DocenteHomeScreen key={user.rut} user={user} onLogout={logout} />
      ) : (
        <ApoderadoHomeScreen key={user.rut} user={user} onLogout={logout} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.indigo700, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingEmoji: { fontSize: 48 },
});
