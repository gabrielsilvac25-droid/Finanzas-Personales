import { useMemo, useState } from 'react'
import { useAuth } from './context/AuthContext'
import { useTema } from './context/ThemeContext'
import { useTransacciones, type NuevaTx } from './hooks/useTransacciones'
import { supabase, faltanClaves } from './lib/supabase'
import { hoyISO, mesActual, mesLegible } from './lib/format'
import type { Transaccion } from './constants/categorias'
import { Login } from './screens/Login'
import { Captura } from './screens/Captura'
import { Resumen } from './screens/Resumen'
import { EditarTx } from './components/EditarTx'
import { NavInferior, type Pestana } from './components/NavInferior'

export default function App() {
  const { session, cargando } = useAuth()

  // Si faltan las variables de entorno, mostramos una guía en vez de pantalla en blanco
  if (faltanClaves) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center safe-top safe-bottom">
        <div className="mx-auto max-w-sm rounded-2xl border border-borde bg-surface p-6">
          <h1 className="text-lg font-semibold">Falta configurar Supabase</h1>
          <p className="mt-2 text-sm text-secundario">
            No se encontraron las variables de entorno. En Vercel ve a
            <span className="text-principal"> Settings → Environment Variables</span> y agrega,
            para el entorno <span className="text-principal">Production</span>:
          </p>
          <ul className="mt-3 space-y-1 text-left text-sm text-principal">
            <li>· <code>VITE_SUPABASE_URL</code></li>
            <li>· <code>VITE_SUPABASE_ANON_KEY</code></li>
          </ul>
          <p className="mt-3 text-xs text-tenue">
            Luego vuelve a desplegar (Redeploy) para que tomen efecto.
          </p>
        </div>
      </div>
    )
  }

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center text-tenue">
        Cargando…
      </div>
    )
  }

  if (!session) return <Login />

  return <AppPrivada />
}

// Lista de meses para el selector (últimos 12 hasta el actual)
function ultimosMeses(n: number): string[] {
  const out: string[] = []
  const [a, m] = mesActual().split('-').map(Number)
  let y = a
  let mes = m
  for (let i = 0; i < n; i++) {
    out.push(`${y}-${String(mes).padStart(2, '0')}`)
    mes--
    if (mes === 0) {
      mes = 12
      y--
    }
  }
  return out
}

function AppPrivada() {
  const { tema, toggle } = useTema()
  const [pestana, setPestana] = useState<Pestana>('capturar')
  const [mesSel, setMesSel] = useState(mesActual())
  const [editando, setEditando] = useState<Transaccion | null>(null)

  const meses = useMemo(() => ultimosMeses(12), [])
  const { items, crear, actualizar, borrar } = useTransacciones(mesSel)

  // Movimientos de hoy (para la lista en Captura)
  const itemsHoy = useMemo(() => items.filter((t) => t.fecha === hoyISO()), [items])

  async function guardar(tx: NuevaTx) {
    // Si capturamos en otro mes que el seleccionado, salta a ese mes
    const mesTx = tx.fecha.slice(0, 7)
    if (mesTx !== mesSel) setMesSel(mesTx)
    await crear(tx)
  }

  return (
    <div className="min-h-screen">
      {/* Encabezado discreto con mes y toggle de tema */}
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-3 safe-top">
        <span className="text-sm font-medium text-secundario">
          {pestana === 'capturar' ? 'Capturar' : mesLegible(mesSel)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggle}
            aria-label="Cambiar tema"
            className="rounded-lg p-2 text-secundario transition active:bg-surface"
          >
            {tema === 'dark' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.2" y1="4.2" x2="5.6" y2="5.6" /><line x1="18.4" y1="18.4" x2="19.8" y2="19.8" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.2" y1="19.8" x2="5.6" y2="18.4" /><line x1="18.4" y1="5.6" x2="19.8" y2="4.2" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            aria-label="Cerrar sesión"
            className="rounded-lg p-2 text-secundario transition active:bg-surface"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      {pestana === 'capturar' ? (
        <Captura itemsHoy={itemsHoy} onGuardar={guardar} onEditar={setEditando} />
      ) : (
        <Resumen items={items} meses={meses} mesSel={mesSel} onMes={setMesSel} onEditar={setEditando} />
      )}

      <NavInferior activa={pestana} onCambio={setPestana} />

      {editando && (
        <EditarTx
          tx={editando}
          onCerrar={() => setEditando(null)}
          onGuardar={actualizar}
          onBorrar={borrar}
        />
      )}
    </div>
  )
}
