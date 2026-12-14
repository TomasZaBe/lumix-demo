# Lumix · Mascota virtual de convivencia escolar (Colegio Fénix)

Repositorio del proyecto Lumix. Contiene proyectos **independientes** que comparten una sola base de datos en Supabase:

```
lumix-demo/
├── lumix-mobile/   # App móvil para estudiantes y apoderados (Expo / React Native) → APK Android
├── lumix-web/      # Portal web para Docente, Dupla Psicosocial y Directivo (React + Vite)
├── supabase/       # Migraciones SQL: esquema, políticas RLS, Realtime y datos de la demo
└── (raíz)          # Demo de presentación: simulador del celular y portal en una sola página
```

| Proyecto | Usuarios | Cómo se ejecuta | Instrucciones |
|---|---|---|---|
| `lumix-mobile` | Estudiantes y apoderados | `npx expo start` / APK | [lumix-mobile/README.md](lumix-mobile/README.md) |
| `lumix-web` | Equipo del colegio | `npm run dev` (puerto 5173) | [lumix-web/README.md](lumix-web/README.md) |
| `supabase` | — | SQL Editor de Supabase, en orden | `supabase/migrations/` |

**Repositorios independientes:** la app y el portal también están publicados por separado, con su propio historial:
[TomasZaBe/lumix-mobile](https://github.com/TomasZaBe/lumix-mobile) y [TomasZaBe/lumix-web](https://github.com/TomasZaBe/lumix-web).
Este repositorio queda como el proyecto general: migraciones de la base de datos, servidor del chat y demo de presentación.

**Qué comparten:** solo la base de datos. Una alerta enviada desde la app llega en vivo a la consola del portal, y un comunicado publicado en el portal llega en vivo a la app, porque ambos se conectan al mismo proyecto de Supabase. No comparten código: cada uno tiene sus propias dependencias y su propio `.env.local`.

## Demo de presentación (raíz)

Página única que muestra el simulador del celular y el portal lado a lado, útil para presentar en un solo computador. Usa la misma base de datos que los otros dos proyectos (o, sin variables de Supabase, el servidor local `server.ts`).

```bash
npm install
cp .env.example .env.local   # VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev                  # http://localhost:3000
```

`lumix-backend/` es el esqueleto del backend anterior a Supabase; ya no lo usan la app ni el portal.
