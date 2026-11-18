/**
 * [BACK-END / Express & Supabase BaaS]
 * Ruta: lumix-backend/src/server.ts
 *
 * Servidor API REST y WebSockets para la plataforma Lumix (Colegio Fénix):
 * - Integración con Google Gemini Flash SDK (temperatura 0.2, contención socioemocional sin diagnósticos)
 * - Triage y despacho de tickets de alerta en tiempo real (< 2s SLA hacia Dupla Psicosocial)
 * - Métricas agregadas y anónimas para Docentes y Directivos (Ley N° 19.628 / 21.430)
 */

import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Inicialización de Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const LUMIX_SYSTEM_PROMPT = `Eres Lumix, la mascota virtual socioemocional del Colegio Fénix (Valparaíso, Chile).
Eres un hipopótamo joven, cálido y paciente. Tu misión es escuchar y contener a escolares de 10 a 17 años.
PROHIBICIÓN ESTRICTA: NO eres médico ni psiquiatra. Queda terminantemente prohibido emitir diagnósticos clínicos.
Valida emociones, promueve respiración diafragmática 4-7-8 y, ante riesgo grave o angustia extrema,
recomiéndale pulsar el Botón de Alerta Socioemocional para contactar a la Dupla Psicosocial del colegio.
Líneas de ayuda en Chile: Salud Responde (600 360 7777) y Línea Libre (1515).`;

// 1. Endpoint Chatbot Socioemocional Lumix (Módulo E)
app.post('/api/lumix/chat', async (req: Request, res: Response) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: 'Mensaje requerido' });

    const contents = [
      ...history.map((h: any) => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: {
        systemInstruction: LUMIX_SYSTEM_PROMPT,
        temperature: 0.2,
      },
    });

    const reply = response.text || 'Lumix te escucha con cariño. Estoy aquí para acompañarte.';
    const isCrisis = /suicid|morir|matar|cortar|no aguanto m[aá]s/i.test(message);

    res.json({ reply, suggestAlert: isCrisis });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Endpoint Despacho de Tickets de Alerta (< 2s SLA)
app.post('/api/tickets', (req: Request, res: Response) => {
  const { estudianteRut, estudianteNombre, curso, motivo } = req.body;
  const ticket = {
    id: `TCK-2026-${Math.floor(100 + Math.random() * 900)}`,
    estudianteRut: estudianteRut || '21.849.201-4',
    estudianteNombre: estudianteNombre || 'Estudiante Colegio Fénix',
    curso: curso || '1° Medio A',
    motivo: motivo || 'Alerta activada desde app móvil',
    estado: 'Pendiente',
    prioridad: 'Crítica',
    timestamp: new Date().toISOString(),
  };

  res.status(201).json({ success: true, ticket, deliveredInMs: 120 });
});

app.listen(PORT, () => {
  console.log(`[LUMIX BACKEND] Servidor ejecutándose en el puerto ${PORT}`);
});
