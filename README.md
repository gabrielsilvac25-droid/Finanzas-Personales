# Finanzas

App web **mobile-first** (PWA instalable) para registrar tus finanzas personales y ver un
resumen mensual. Un solo usuario, en español, moneda MXN. Tema oscuro por defecto con acento
violeta, modo claro disponible.

Stack: React + Vite + TypeScript · Tailwind · Supabase (Auth magic link + Postgres) ·
recharts · vite-plugin-pwa.

---

## 1. Crear el proyecto en Supabase

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto nuevo (anota la contraseña
   de la base de datos).
2. En el menú lateral abre **SQL Editor → New query**, pega TODO el contenido de
   [`supabase.sql`](./supabase.sql) y pulsa **Run**. Esto crea la tabla `transacciones` y
   activa Row Level Security (cada quien solo ve sus filas).
3. Activa el login por correo: **Authentication → Providers → Email** y deja activado
   *"Email"* (el magic link viene incluido). En **Authentication → URL Configuration** agrega
   tus URLs de redirección:
   - `http://localhost:5173` (para desarrollo)
   - la URL de Vercel cuando la tengas (p.ej. `https://finanzas.vercel.app`)

## 2. Poner las variables de entorno

1. En Supabase ve a **Project Settings → API** y copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
2. En la raíz del proyecto, copia el ejemplo y rellena tus claves:
   ```bash
   cp .env.example .env
   ```
   ```
   VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-key-publica
   ```
   > Las claves NUNCA van en el código; siempre se leen del `.env` (que está en `.gitignore`).

## 3. Correr en local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Escribe tu correo, pulsa **Enviar enlace** y abre el enlace que
te llega para entrar.

Otros comandos:
```bash
npm run build     # build de producción (genera /dist)
npm run preview   # sirve el build para probarlo
```

## 4. Instalar en el celular y publicar en Vercel

### Publicar en Vercel
1. Sube el proyecto a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com) → **Add New → Project**, importa el repo.
   Vercel detecta Vite automáticamente (no cambies el build command).
3. En **Settings → Environment Variables** agrega `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` con los mismos valores de tu `.env`.
4. **Deploy**. Cuando termine, copia la URL pública y agrégala en Supabase
   (**Authentication → URL Configuration → Redirect URLs**), para que el magic link funcione
   en producción.

### Instalar en tu Android (Samsung Galaxy S24+)
1. Abre la URL de Vercel en **Chrome**.
2. Menú (⋮) → **Agregar a pantalla de inicio** / **Instalar app**.
3. Se abre en pantalla completa (standalone), vertical, con su ícono violeta.

---

## Estructura

```
src/
├─ lib/            supabase, formato MXN/fechas, cálculos del resumen
├─ constants/      categorías + reglas de autocompletado (editables)
├─ context/        Auth (sesión) y Theme (claro/oscuro)
├─ hooks/          useTransacciones (CRUD por mes)
├─ components/     UI reutilizable (Card, Toast, chips, teclado, nav, modal editar)
└─ screens/        Login, Captura, Resumen
```

Las **categorías** y su **autocompletado** se editan en
[`src/constants/categorias.ts`](./src/constants/categorias.ts).

Los **íconos** PWA son placeholders generados por
[`scripts/generar-iconos.mjs`](./scripts/generar-iconos.mjs)
(`node scripts/generar-iconos.mjs`). Reemplázalos en `/public` cuando tengas los tuyos.
