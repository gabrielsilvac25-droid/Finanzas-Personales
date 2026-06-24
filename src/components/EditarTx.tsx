import { useState } from 'react'
import { pesos } from '../lib/format'
import {
  CATEGORIAS_GASTO,
  CATEGORIAS_INGRESO,
  METODOS,
  colorCategoria,
  type Transaccion,
  type Metodo,
} from '../constants/categorias'
import type { NuevaTx } from '../hooks/useTransacciones'

// Hoja modal para editar o borrar un movimiento existente.
export function EditarTx({
  tx,
  onCerrar,
  onGuardar,
  onBorrar,
}: {
  tx: Transaccion
  onCerrar: () => void
  onGuardar: (id: string, cambios: Partial<NuevaTx>) => Promise<unknown>
  onBorrar: (id: string) => Promise<unknown>
}) {
  const [categoria, setCategoria] = useState(tx.categoria)
  const [concepto, setConcepto] = useState(tx.concepto ?? '')
  const [metodo, setMetodo] = useState<Metodo>(tx.metodo ?? 'Nu')
  const [fecha, setFecha] = useState(tx.fecha)
  const [ocupado, setOcupado] = useState(false)

  const cats = tx.tipo === 'Gasto' ? CATEGORIAS_GASTO : CATEGORIAS_INGRESO

  async function guardar() {
    setOcupado(true)
    try {
      await onGuardar(tx.id, {
        categoria,
        concepto: concepto.trim() || null,
        metodo,
        fecha,
      })
      onCerrar()
    } finally {
      setOcupado(false)
    }
  }

  async function borrar() {
    if (!confirm('¿Borrar este movimiento?')) return
    setOcupado(true)
    try {
      await onBorrar(tx.id)
      onCerrar()
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="fixed inset-0 z-modal flex items-end justify-center">
      {/* Fondo */}
      <div className="absolute inset-0 z-backdrop bg-black/50" onClick={onCerrar} />

      {/* Hoja */}
      <div className="relative z-modal w-full max-w-md rounded-t-2xl border-t border-borde bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">Editar movimiento</h3>
          <span className="tabular text-lg font-semibold">
            {tx.tipo === 'Ingreso' ? '+' : '−'}{pesos(tx.monto)}
          </span>
        </div>

        <div className="space-y-4">
          {/* Categoría */}
          <div>
            <p className="mb-2 text-xs text-tenue">Categoría</p>
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => {
                const sel = c.nombre === categoria
                return (
                  <button
                    key={c.nombre}
                    type="button"
                    onClick={() => setCategoria(c.nombre)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                      sel ? 'border-acento bg-acento-bg text-principal' : 'border-borde bg-base text-secundario'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: colorCategoria(c.nombre) }} />
                    {c.nombre}
                  </button>
                )
              })}
            </div>
          </div>

          <input
            type="text"
            value={concepto}
            onChange={(e) => setConcepto(e.target.value)}
            placeholder="Concepto"
            className="w-full rounded-xl border border-borde bg-base px-4 py-3 text-principal placeholder:text-tenue outline-none focus:border-acento"
          />

          <div>
            <p className="mb-2 text-xs text-tenue">Método</p>
            <div className="flex flex-wrap gap-2">
              {METODOS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetodo(m)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    metodo === m ? 'border-acento bg-acento-bg text-principal' : 'border-borde bg-base text-secundario'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full rounded-xl border border-borde bg-base px-4 py-3 text-principal outline-none focus:border-acento"
          />

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={borrar}
              disabled={ocupado}
              className="rounded-xl border border-borde px-4 py-3 font-medium text-rojo transition active:bg-base disabled:opacity-50"
            >
              Borrar
            </button>
            <button
              type="button"
              onClick={guardar}
              disabled={ocupado}
              className="flex-1 rounded-xl bg-acento py-3 font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
            >
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
