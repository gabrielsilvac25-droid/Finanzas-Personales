import { useState } from 'react'
import { supabase } from '../lib/supabase'

// Pantalla de acceso con magic link por correo (un solo usuario).
export function Login() {
  const [correo, setCorreo] = useState('')
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'enviado' | 'error'>('idle')
  const [msgError, setMsgError] = useState('')

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!correo) return
    setEstado('enviando')
    const { error } = await supabase.auth.signInWithOtp({
      email: correo,
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) {
      setMsgError(error.message)
      setEstado('error')
    } else {
      setEstado('enviado')
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center px-6 safe-top safe-bottom">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-acento text-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Finanzas</h1>
          <p className="mt-1.5 text-sm text-secundario">
            Te enviamos un enlace para entrar
          </p>
        </div>

        {estado === 'enviado' ? (
          <div className="rounded-2xl border border-borde bg-surface p-6 text-center">
            <p className="text-principal">Revisa tu correo</p>
            <p className="mt-1.5 text-sm text-secundario">
              Enviamos un enlace a <span className="text-principal">{correo}</span>. Ábrelo en este celular.
            </p>
          </div>
        ) : (
          <form onSubmit={enviar} className="space-y-3">
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-borde bg-surface px-4 py-3.5 text-principal placeholder:text-tenue outline-none focus:border-acento"
            />
            <button
              type="submit"
              disabled={estado === 'enviando'}
              className="w-full rounded-xl bg-acento py-3.5 font-medium text-white transition active:scale-[0.98] disabled:opacity-60"
            >
              {estado === 'enviando' ? 'Enviando…' : 'Enviar enlace'}
            </button>
            {estado === 'error' && (
              <p className="text-center text-sm text-rojo">{msgError}</p>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
