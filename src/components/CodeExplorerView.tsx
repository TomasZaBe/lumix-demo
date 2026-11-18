/**
 * [ARQUITECTURA & CÓDIGO FUENTE MULTI-ENTORNO]
 * Ruta: src/components/CodeExplorerView.tsx
 *
 * Visor técnico y explorador de repositorios separados:
 * 1. [APP MÓVIL - Expo/React Native] (/lumix-mobile)
 * 2. [PORTAL WEB - React/Vite] (/lumix-web)
 * 3. [BACK-END / SUPABASE] (/supabase)
 * 4. [BACK-END / Express & Gemini API] (/lumix-backend)
 */

import React, { useState } from 'react';
import { Copy, Check, Server, Database, Smartphone, Globe, FolderTree } from 'lucide-react';

interface CodeSnippet {
  id: string;
  envTag: string;
  filePath: string;
  description: string;
  code: string;
  category: 'mobile' | 'web' | 'supabase' | 'backend';
}

const SNIPPETS: CodeSnippet[] = [
  {
    id: 'mobile-login',
    category: 'mobile',
    envTag: '[APP MÓVIL - Expo SDK 57]',
    filePath: 'lumix-mobile/src/screens/LoginScreen.tsx',
    description: 'Login móvil por RUT (sin requerir correos a menores) para Estudiantes y Apoderados',
    code: `import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { authService } from '../services/authService';

export default function LoginScreen({ navigation, onLogin }: any) {
  const [tab, setTab] = useState<'estudiante' | 'apoderado'>('estudiante');
  const [rut, setRut] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    const res = authService.loginMobile(rut, secret, tab);
    if (res.success && res.user) {
      if (onLogin) onLogin(res.user);
    } else {
      setError(res.error || 'Credenciales incorrectas');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Lumix Convivencia Escolar</Text>
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => setTab('estudiante')}><Text>Estudiante</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setTab('apoderado')}><Text>Apoderado</Text></TouchableOpacity>
      </View>
      <TextInput placeholder="RUT (ej: 21.849.201-4)" value={rut} onChangeText={setRut} />
      <TextInput placeholder="PIN / Clave" secureTextEntry value={secret} onChangeText={setSecret} />
      <TouchableOpacity onPress={handleLogin}><Text>Ingresar a la App Móvil</Text></TouchableOpacity>
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'web-login',
    category: 'web',
    envTag: '[PORTAL WEB - React/Vite]',
    filePath: 'lumix-web/src/screens/WebLoginScreen.tsx',
    description: 'Login institucional para Docente Jefe, Dupla Psicosocial y Directivo UTP',
    code: `import React, { useState } from 'react';
import { authService, WebUser } from '../services/authService';

export const WebLoginScreen: React.FC<{ onLoginSuccess: (user: WebUser) => void }> = ({ onLoginSuccess }) => {
  const [emailOrRut, setEmailOrRut] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authService.loginWeb(emailOrRut, password);
    if (res.success && res.user) {
      onLoginSuccess(res.user);
    } else {
      setError(res.error || 'Credenciales incorrectas');
    }
  };

  return (
    <div className="login-container">
      <h2>Colegio Fénix · Portal Institucional Web</h2>
      <p>Acceso restringido a Docentes, Dupla Psicosocial y Dirección</p>
      <form onSubmit={handleSubmit}>
        <input placeholder="Correo @colegiofenix.cl o RUT" value={emailOrRut} onChange={(e) => setEmailOrRut(e.target.value)} />
        <input type="password" placeholder="Contraseña institucional" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Acceder al Portal Web</button>
      </form>
    </div>
  );
};`,
  },
  {
    id: 'supabase-migration',
    category: 'supabase',
    envTag: '[BACK-END / SUPABASE RLS]',
    filePath: 'lumix-backend/supabase/migrations/20260101_init_lumix_schema.sql',
    description: 'PostgreSQL, Padrón Escolar, Tickets y Reglas RLS Ley 19.628 / 21.430',
    code: `-- Padrón escolar oficial por RUT (sin requerir correo a menores)
CREATE TABLE padron_escolar (
  rut VARCHAR(12) PRIMARY KEY,
  nombre_completo VARCHAR(150) NOT NULL,
  curso VARCHAR(30) NOT NULL,
  apoderado_nombre VARCHAR(150) NOT NULL,
  apoderado_contacto VARCHAR(30) NOT NULL,
  habilitado BOOLEAN DEFAULT TRUE
);

-- Registros de tickets de alerta socioemocional (< 2s SLA)
CREATE TABLE tickets_alerta (
  id VARCHAR(20) PRIMARY KEY,
  estudiante_rut VARCHAR(12) NOT NULL REFERENCES padron_escolar(rut),
  motivo TEXT NOT NULL,
  estado VARCHAR(20) DEFAULT 'Pendiente',
  prioridad VARCHAR(15) DEFAULT 'Crítica',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Dupla Psicosocial lee identidades individuales para atención clínica
CREATE POLICY dupla_acceso_tickets ON tickets_alerta
  FOR ALL TO authenticated
  USING (auth.jwt() ->> 'role' = 'dupla_psicosocial');

-- RLS: Docentes y directivos tienen PROHIBIDO ver identidades individuales (Ley 19.628)
-- Solo pueden consultar la vista agregada y anónima:
CREATE VIEW vista_clima_escolar_anonima AS
SELECT 
  curso,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'verde')::DECIMAL / COUNT(*) * 100, 1) AS pct_verde,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'amarillo')::DECIMAL / COUNT(*) * 100, 1) AS pct_amarillo,
  ROUND(COUNT(*) FILTER (WHERE nivel_semaforo = 'rojo')::DECIMAL / COUNT(*) * 100, 1) AS pct_rojo
FROM semaforo_registros
GROUP BY curso;`,
  },
  {
    id: 'backend-gemini',
    category: 'backend',
    envTag: '[BACK-END / Node.js Express]',
    filePath: 'lumix-backend/src/server.ts',
    description: 'Consumo controlado de Google Gemini Flash (temp 0.2) y contención socioemocional',
    code: `import express from 'express';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SYSTEM_PROMPT = \`Eres Lumix, la mascota virtual socioemocional del Colegio Fénix (Valparaíso).
Eres un hipopótamo joven, cálido y paciente.
PROHIBICIÓN ESTRICTA: NO eres médico ni psiquiatra. Nunca emitas diagnósticos clínicos.
Valida emociones, promueve respiración 4-7-8 y sugiere el Botón de Alerta ante riesgo grave.\`;

app.post('/api/lumix/chat', async (req, res) => {
  const { message } = req.body;
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: [{ role: 'user', parts: [{ text: message }] }],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.2, // Estrictamente 0.2 para evitar alucinaciones
    },
  });
  res.json({ reply: response.text });
});`,
  },
];

export const CodeExplorerView: React.FC = () => {
  const [activeSnippet, setActiveSnippet] = useState<CodeSnippet>(SNIPPETS[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-300 text-xs font-semibold mb-2">
              <FolderTree className="w-3.5 h-3.5" /> Arquitectura Separada por Entorno
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-heading">
              Estructura de Repositorios y Código Fuente
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              1. <strong>/lumix-mobile</strong> (React Native Expo SDK 57) · 2. <strong>/lumix-web</strong> (React + Vite) · 3. <strong>/supabase</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-slate-800 text-indigo-300 px-3 py-1.5 rounded-xl border border-slate-700">
              Expo SDK 57 (Móvil) + React/Vite (Web)
            </span>
          </div>
        </div>
      </div>

      {/* Snippet Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {SNIPPETS.map((snip) => (
          <button
            key={snip.id}
            onClick={() => setActiveSnippet(snip)}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              activeSnippet.id === snip.id
                ? 'border-indigo-500 bg-white shadow-md ring-2 ring-indigo-200'
                : 'border-slate-200 bg-white/70 hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              {snip.category === 'mobile' ? (
                <Smartphone className="w-4 h-4 text-sky-600" />
              ) : snip.category === 'web' ? (
                <Globe className="w-4 h-4 text-teal-600" />
              ) : snip.category === 'supabase' ? (
                <Database className="w-4 h-4 text-emerald-600" />
              ) : (
                <Server className="w-4 h-4 text-purple-600" />
              )}
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {snip.category === 'mobile'
                  ? 'App Móvil (Expo)'
                  : snip.category === 'web'
                  ? 'Portal Web (Vite)'
                  : snip.category === 'supabase'
                  ? 'Supabase RLS'
                  : 'Backend Gemini'}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-800 truncate font-mono">
              {snip.filePath.split('/').pop()}
            </p>
            <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
              {snip.description}
            </p>
          </button>
        ))}
      </div>

      {/* Code Viewer Box */}
      <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-xl">
        {/* Code Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950 border-b border-slate-800 text-slate-300">
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-xs text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800">
              {activeSnippet.envTag}
            </span>
            <span className="font-mono text-xs text-slate-200">{activeSnippet.filePath}</span>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all active:scale-95 border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar código</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content */}
        <div className="p-5 overflow-x-auto max-h-[520px]">
          <pre className="font-mono text-xs text-slate-300 leading-relaxed">
            <code>{activeSnippet.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
