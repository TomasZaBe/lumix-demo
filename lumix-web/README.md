# Lumix · Portal Web Institucional (React + Vite)

Portal del Colegio Fénix para el equipo del colegio. Es un proyecto **independiente** de la app móvil (`../lumix-mobile`): tiene sus propias dependencias, su propia configuración y se publica por separado. Lo único que comparten es la **base de datos en Supabase**.

| Rol | Qué ve |
|---|---|
| **Docente Jefe** | Métricas anónimas de su curso (Ley N° 19.628 y N° 21.430) y envío de comunicados a su curso |
| **Dupla Psicosocial / Convivencia** | Consola de alertas en tiempo real (Supabase Realtime), bitácora de cada caso y check-ins en rojo de los últimos 7 días |
| **Directivo / UTP** | Tablero institucional y comunicados para todo el colegio |

Cada cuenta ve solo la sección de su rol. El rol se lee de la tabla `perfiles` en Supabase y las políticas RLS impiden leer o modificar datos de otro rol, aunque se intente desde fuera del portal.

## Requisitos

- Node.js 20 o superior
- Las migraciones de `../supabase/migrations` aplicadas en el proyecto de Supabase (en orden)

## Ejecutar en local

```bash
cd lumix-web
npm install
cp .env.example .env.local   # completar URL y Publishable key de Supabase
npm run dev
```

Abrir `http://localhost:5173`.

## Variables de entorno (`.env.local`)

| Variable | Dónde se obtiene |
|---|---|
| `VITE_SUPABASE_URL` | Supabase → Project Settings → Data API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → *Publishable key* |

La clave publicable está pensada para el navegador; la protección de los datos la dan las políticas RLS. **Nunca** se usa la *secret key* en este proyecto.

## Publicar

```bash
npm run build   # genera dist/ (sitio estático)
```

La carpeta `dist/` se puede publicar en cualquier hosting estático (Vercel, Netlify, GitHub Pages), configurando las mismas dos variables de entorno en el hosting.

## Estructura

```
src/
├── App.tsx                     # login → portal según el rol
├── screens/
│   ├── WebLoginScreen.tsx      # acceso por RUT o correo @colegiofenix.cl
│   ├── WebPortalContainer.tsx  # cabecera y sección del rol
│   ├── DocenteView.tsx
│   ├── DuplaPsicosocialView.tsx
│   └── DirectivoView.tsx
└── services/
    ├── supabase.ts             # cliente y conversión de filas
    ├── authService.ts          # login con Supabase Auth
    ├── comunicados.ts          # publicación de comunicados
    └── tipos.ts
```
