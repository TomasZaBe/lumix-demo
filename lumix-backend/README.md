# Lumix Convivencia Escolar — Proyecto 3: Backend API & Supabase

Servidor backend desarrollado en **Node.js, Express y Google Gemini Flash SDK**, con base de datos **PostgreSQL en Supabase** gobernada por **Row Level Security (RLS)** para el cumplimiento estricto de la Ley N° 19.628 y Ley N° 21.430.

## Responsabilidades Exclusivas
- **Google Gemini Flash (temp 0.2)**: Contención socioemocional de primer orden sin diagnósticos clínicos y recomendación del botón de alerta ante situaciones de riesgo.
- **Triage de Alertas en Tiempo Real**: Recepción y despacho de tickets con SLA inferior a 2 segundos hacia la Dupla Psicosocial.
- **Migraciones Supabase**: Esquema relacional (`padron_escolar`, `perfiles_lumix`, `semaforo_registros`, `tickets_alerta`, `comunicados_institucionales`) y vista anónima `vista_clima_escolar_anonima`.

## Instrucciones de Ejecución Local
```bash
cd lumix-backend
npm install
npm run dev
```
El servidor se iniciará en `http://localhost:3001`.

## Aplicar Migraciones en Supabase
Copiar y ejecutar el archivo SQL en el Editor SQL de tu proyecto Supabase:
`lumix-backend/supabase/migrations/20260101_init_lumix_schema.sql`
