/**
 * [PROYECTO 1: APP MÓVIL - Expo SDK 57]
 * Ruta: lumix-mobile/App.tsx
 *
 * Punto de entrada independiente para la app móvil de Estudiantes y Apoderados.
 * Maneja el flujo de Login por RUT y navegación hacia Estudiante o Apoderado.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import LoginScreen from './src/screens/LoginScreen';
import EstudianteHomeScreen from './src/screens/EstudianteHomeScreen';
import ApoderadoHomeScreen from './src/screens/ApoderadoHomeScreen';
import { MobileUser, authService } from './src/services/authService';

export default function App() {
  const [currentUser, setCurrentUser] = useState<MobileUser | null>(authService.getUser());

  return (
    <View style={styles.root}>
      <StatusBar style="auto" />
      {!currentUser ? (
        <LoginScreen onLoginSuccess={setCurrentUser} />
      ) : currentUser.rol === 'estudiante' ? (
        <EstudianteHomeScreen
          user={currentUser}
          onLogout={() => {
            authService.logout();
            setCurrentUser(null);
          }}
        />
      ) : (
        <ApoderadoHomeScreen
          user={currentUser}
          onLogout={() => {
            authService.logout();
            setCurrentUser(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
});
