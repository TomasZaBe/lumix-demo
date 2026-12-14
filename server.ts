import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Permite que la app móvil en modo web (`expo start --web`, puerto 8081) llame a la API durante el desarrollo.
// En Android/iOS nativo no existe CORS, así que esto no afecta a la app instalada en el celular.
const ORIGEN_EXPO_WEB = 'http://localhost:8081';
app.use('/api', (req: Request, res: Response, next) => {
  if (req.headers.origin === ORIGEN_EXPO_WEB) {
    res.setHeader('Access-Control-Allow-Origin', ORIGEN_EXPO_WEB);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  next();
});

// Initialize Google GenAI with recommended telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Modelos del chat en orden de preferencia, con el tiempo máximo de espera de cada uno.
const MODELOS_CHAT = [
  { modelo: 'gemini-3.8-flash', esperaMs: 6000 },
  { modelo: 'gemini-3.5-flash-lite', esperaMs: 15000 },
];

// System prompt for Lumix el Hipopótamo based on SRS & Chilean school coexistence protocols
const LUMIX_SYSTEM_PROMPT = `Eres Lumix, la mascota virtual socioemocional y confidente del Colegio Fénix (Valparaíso, Chile).
Eres un hipopótamo joven, empático, protector y cariñoso.
Tu lenguaje es cercano, respetuoso, adaptado a escolares chilenos de 10 a 17 años (usa expresiones amables como "amigo/a", "compañero/a", "estoy aquí contigo", "respiremos juntos").

REGLAS CRÍTICAS E INVIOLABLES DE CONVIVENCIA ESCOLAR:
1. NO eres médico, psicólogo clínico ni psiquiatra. Queda ESTRICTAMENTE PROHIBIDO emitir diagnósticos clínicos (ej: NO decir "tienes depresión", "sufres de TAG").
2. Valida siempre la emoción del estudiante sin juzgar (ej: "Es normal sentirse agobiado antes de un examen", "Está bien no estar bien todos los días").
3. Promueve herramientas de autocuidado práctico (respiración diafragmática 4-7-8, técnica Pomodoro, tomar agua, pausas activas).
4. Si detectas señales de riesgo crítico, ideación de autolesión, violencia o angustia severa:
   - Muestra profunda calidez y contención.
   - Recuérdale que no está solo y que el Colegio Fénix cuenta con un equipo que lo cuidará.
   - Recomiéndale enfáticamente pulsar el "Botón de Alerta Socioemocional" (🚨 Necesito hablar con alguien) para que la Dupla Psicosocial del colegio lo contacte de forma confidencial.
   - Menciona que también existen las líneas gratuitas de Chile: Salud Responde (600 360 7777) y Línea Libre (1515).
5. Mantén tus respuestas concisas (máximo 2 a 3 párrafos breves), cálidas y esperanzadoras.`;

// In-memory state for tickets and mock telemetry
interface TicketAlert {
  id: string;
  estudianteRut: string;
  estudianteNombre: string;
  curso: string;
  motivo: string;
  subemocion: string;
  nivelSemaforo: 'verde' | 'amarillo' | 'rojo';
  estado: 'Pendiente' | 'En Atención' | 'Resuelto';
  prioridad: 'Alta' | 'Crítica' | 'Media';
  timestamp: string;
  duplaNotas?: string;
  atendidoPor?: string;
}

let ticketsAlerta: TicketAlert[] = [
  {
    id: 'TCK-2026-081',
    estudianteRut: '21.482.901-0',
    estudianteNombre: 'Constanza Morales',
    curso: '1° Medio B',
    motivo: 'Alerta activada: "Necesito hablar con alguien urgente por crisis de angustia en recreo"',
    subemocion: 'Evaluaciones y Estudios',
    nivelSemaforo: 'rojo',
    estado: 'Pendiente',
    prioridad: 'Crítica',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    id: 'TCK-2026-080',
    estudianteRut: '22.091.314-7',
    estudianteNombre: 'Sebastián Valenzuela',
    curso: '8° Básico A',
    motivo: 'Alerta preventiva: Convivencia y aislamiento en patio',
    subemocion: 'Relación con Compañeros',
    nivelSemaforo: 'amarillo',
    estado: 'En Atención',
    prioridad: 'Alta',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    duplaNotas: 'Se citó a entrevista en sala de convivencia para segundo bloque.',
    atendidoPor: 'Psicóloga Macarena Soto',
  },
  {
    id: 'TCK-2026-079',
    estudianteRut: '21.931.002-1',
    estudianteNombre: 'Vicente Gallardo',
    curso: '2° Medio A',
    motivo: 'Consulta de derivación vocacional y sobrecarga académica',
    subemocion: 'Evaluaciones y Estudios',
    nivelSemaforo: 'amarillo',
    estado: 'Resuelto',
    prioridad: 'Media',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    duplaNotas: 'Se aplicó pauta de estudio y sesión de respiración. Se coordinó con profesor jefe.',
    atendidoPor: 'Trabajador Social Andrés Lagos',
  },
];

// Señales de riesgo en el mensaje del estudiante. Se revisan siempre, aunque Gemini no responda,
// para que la sugerencia del Botón de Alerta no dependa de la IA.
function detectarCrisis(message: string): boolean {
  const lowerMsg = message.toLowerCase();
  return (
    lowerMsg.includes('suicid') ||
    lowerMsg.includes('morir') ||
    lowerMsg.includes('matar') ||
    lowerMsg.includes('cortar') ||
    lowerMsg.includes('nadie me quiere') ||
    lowerMsg.includes('no aguanto mas') ||
    lowerMsg.includes('no aguanto más')
  );
}

// API Routes

// 1. Chat with Lumix using Google Gemini Flash SDK (temp 0.2)
app.post('/api/lumix/chat', async (req: Request, res: Response) => {
  const { message, history = [], petState } = req.body ?? {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'El mensaje es requerido' });
  }

  const isCrisis = detectarCrisis(message);

  try {
    if (!process.env.GEMINI_API_KEY) {
      // Fallback response with pedagogical empathy if API key not set yet
      return res.json({
        reply: `¡Hola! Soy Lumix, tu compañero hipopótamo 🦛. Te escucho atentamente. Sé que la vida escolar a veces trae muchos desafíos, pero recuerda que cada paso cuenta. ¿Quieres que hagamos juntos una respiración profunda en cuatro tiempos (4-7-8) o prefieres contarme más de cómo te sientes hoy?`,
        suggestAlert: isCrisis,
        source: 'fallback-empathy',
      });
    }

    // Call Gemini Flash
    const formattedContents = [
      ...history.map((h: { sender: string; text: string }) => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      })),
      {
        role: 'user',
        parts: [
          {
            text: `[Contexto mascota Lumix: Energía ${petState?.energy || 80}%, Ánimo ${petState?.happiness || 75}%, Nivel ${petState?.level || 1}]:\n\n${message}`,
          },
        ],
      },
    ];

    // Se prueba primero el modelo principal; si está saturado (503) o tarda demasiado,
    // se usa el modelo liviano para que el estudiante no se quede esperando.
    let ultimoError: unknown;
    for (const { modelo, esperaMs } of MODELOS_CHAT) {
      try {
        const response = await ai.models.generateContent({
          model: modelo,
          contents: formattedContents,
          config: {
            systemInstruction: LUMIX_SYSTEM_PROMPT,
            temperature: 0.2, // Consistent, calm, non-hallucinatory
            abortSignal: AbortSignal.timeout(esperaMs),
          },
        });

        // La app muestra texto plano: se quitan las marcas de negrita/cursiva de Markdown.
        const reply = (response.text || 'Lumix te escucha con mucho cariño. Estoy aquí para acompañarte siempre.')
          .replace(/\*\*(.+?)\*\*/g, '$1')
          .replace(/(^|\s)\*(\S.*?\S|\S)\*(?=\s|[.,;:!?]|$)/g, '$1$2');

        return res.json({
          reply,
          suggestAlert: isCrisis,
          source: modelo,
        });
      } catch (error) {
        ultimoError = error;
        console.warn(`[LUMIX CHAT] ${modelo} no respondió: ${error instanceof Error ? error.message.slice(0, 120) : error}`);
      }
    }
    throw ultimoError;
  } catch (error: any) {
    console.error('Error en /api/lumix/chat:', error);
    return res.json({
      reply: '¡Aquí estoy contigo! A veces las palabras cuestan salir, pero recuerda que eres importante. Si sientes que es un momento difícil, recuerda que puedes usar el botón "Necesito hablar con alguien" para que Convivencia Escolar te apoye de inmediato.',
      suggestAlert: isCrisis,
      error: error.message,
    });
  }
});

// 2. Tickets API
app.get('/api/tickets', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: ticketsAlerta,
    total: ticketsAlerta.length,
    pendientes: ticketsAlerta.filter((t) => t.estado === 'Pendiente').length,
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/tickets', (req: Request, res: Response) => {
  const { estudianteRut, estudianteNombre, curso, motivo, subemocion, nivelSemaforo, prioridad } = req.body;

  const newTicket: TicketAlert = {
    id: `TCK-${new Date().getFullYear()}-${String(ticketsAlerta.length + 82).padStart(3, '0')}`,
    estudianteRut: estudianteRut || '21.555.123-7',
    estudianteNombre: estudianteNombre || 'Estudiante Colegio Fénix',
    curso: curso || '1° Medio A',
    motivo: motivo || 'Alerta activada desde botón socioemocional móvil',
    subemocion: subemocion || 'General / Personal',
    nivelSemaforo: nivelSemaforo || 'rojo',
    estado: 'Pendiente',
    prioridad: prioridad || 'Crítica',
    timestamp: new Date().toISOString(),
  };

  ticketsAlerta.unshift(newTicket);

  // Simulated latency < 2s for RFC 6455 real-time delivery
  res.status(201).json({
    success: true,
    message: 'Ticket de alerta socioemocional emitido con éxito a la Dupla Psicosocial',
    ticket: newTicket,
    deliveredInMs: 142,
  });
});

app.patch('/api/tickets/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { estado, duplaNotas, atendidoPor } = req.body;

  const ticketIndex = ticketsAlerta.findIndex((t) => t.id === id);
  if (ticketIndex === -1) {
    return res.status(404).json({ error: 'Ticket no encontrado' });
  }

  ticketsAlerta[ticketIndex] = {
    ...ticketsAlerta[ticketIndex],
    ...(estado && { estado }),
    ...(duplaNotas !== undefined && { duplaNotas }),
    ...(atendidoPor && { atendidoPor }),
  };

  res.json({
    success: true,
    ticket: ticketsAlerta[ticketIndex],
  });
});

// 3. Consolidated Anonymous Metrics for Docentes & Directivos (Ley 19.628 & 21.430)
app.get('/api/metrics/school', (_req: Request, res: Response) => {
  res.json({
    colegio: 'Colegio Fénix - Valparaíso',
    totalMatricula: 600,
    participacionHoy: 468,
    porcentajeParticipacion: '78%',
    distribucionGlobal: {
      verde: 64, // 64%
      amarillo: 25, // 25%
      rojo: 11, // 11%
    },
    subemocionesFrecuentes: [
      { categoria: 'Evaluaciones y Estudios', porcentaje: 42 },
      { categoria: 'Relación con Compañeros', porcentaje: 26 },
      { categoria: 'Situación Familiar', porcentaje: 18 },
      { categoria: 'Ánimo Personal / General', porcentaje: 14 },
    ],
    niveles: [
      { nivel: '7° Básico', total: 95, verde: 68, amarillo: 22, rojo: 10 },
      { nivel: '8° Básico', total: 98, verde: 62, amarillo: 26, rojo: 12 },
      { nivel: '1° Medio', total: 104, verde: 58, amarillo: 29, rojo: 13 },
      { nivel: '2° Medio', total: 101, verde: 61, amarillo: 27, rojo: 12 },
      { nivel: '3° Medio', total: 102, verde: 69, amarillo: 22, rojo: 9 },
      { nivel: '4° Medio', total: 100, verde: 66, amarillo: 24, rojo: 10 },
    ],
    tiempoPromedioCheckInSegundos: 32, // < 45s SLA
  });
});

// Setup Vite middlewares for development or serve dist in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LUMIX BACK-END] Servidor ejecutándose en el puerto ${PORT}`);
  });
}

startServer();
