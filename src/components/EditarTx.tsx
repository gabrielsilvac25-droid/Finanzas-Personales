import { useState } from 'react'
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
  const [monto, setMonto] = useState(String(tx.monto))
  const [categoria, setCategoria] = useState(tx.categoria)
  const [clasif, setClasif] = useState(tx.clasificacion)
  const [importancia, setImportancia] = useState<number | null>(tx.importancia)
  const [concepto, setConcepto] = useState(tx.concepto ?? '')
  const [metodo, setMetodo] = useState<Metodo>(tx.metodo ?? 'Nu')
  const [fecha, setFecha] = useState(tx.fecha)
  const [ocupado, setOcupado] = useState(false)

  const cats = tx.tipo === 'Gasto' ? CATEGORIAS_GASTO : CATEGORIAS_INGRESO
  const montoNum = Number(monto) || 0

  async function guardar() {
    if (montoNum <= 0) return
    setOcupado(true)
    try {
      await onGuardar(tx.id, {
        monto: montoNum,
        categoria,
        clasificacion: clasif,
        importancia: clasif === 'Innecesario' ? importancia : null,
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

      {/* Hoja (con scroll interno por si crece el contenido) */}
      <div className="relative z-modal max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-2xl border-t border-borde bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">Editar movimiento</h3>
          <span className="text-xs text-tenue">{tx.tipo}</span>
        </div>

        <div className="space-y-4">
          {/* Monto editable */}
          <div>
            <p className="mb-2 text-xs text-tenue">Monto</p>
            <div className="flex items-center gap-2 rounded-xl border border-borde bg-base px-4 py-3 focus-within:border-acento">
              <span className="text-lg text-tenue">$</span>
              <input
                type="number"
                inputMode="decimal"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                className="tabular w-full bg-transparent text-lg font-semibold text-principal outline-none"
              />
            </div>
          </div>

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

          {/* Clasificación + importancia (solo en gastos) */}
          {tx.tipo === 'Gasto' && (
            <div>
              <p className="mb-2 text-xs text-tenue">Clasificación</p>
              <div className="flex gap-2">
                {['Necesario', 'Innecesario', 'Por revisar'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setClasif(c)
                      setImportancia(c === 'Innecesario' ? importancia ?? 1 : null)
                    }}
                    className={`flex-1 rounded-full border py-2 text-xs font-medium transition ${
                      clasif === c ? 'border-acento bg-acento-bg text-principal' : 'border-borde bg-base text-secundario'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {clasif === 'Innecesario' && (
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setImportancia(n)}
                      className={`flex-1 rounded-full border py-2 text-sm font-medium transition ${
                        importancia === n ? 'border-acento bg-acento text-white' : 'border-borde bg-base text-secundario'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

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
              disabled={ocupado || montoNum <= 0}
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
