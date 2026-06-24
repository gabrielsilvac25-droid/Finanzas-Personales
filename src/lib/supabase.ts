import { createClient } from '@supabase/supabase-js'

// Las claves se leen SIEMPRE de variables de entorno, nunca van en el código.
// .trim() evita fallos por espacios accidentales al pegarlas en Vercel.
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

// True si faltan las variables (lo usamos para mostrar un mensaje claro y no pantalla en blanco)
export const faltanClaves = !url || !anonKey

if (faltanClaves) {
  console.error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Revisa las variables de entorno.'
  )
}

// Si faltan las claves, usamos valores dummy para que createClient NO truene
// (la app mostrará una pantalla de configuración en vez de quedarse en blanco).
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true, // necesario para el magic link
    },
  }
)
