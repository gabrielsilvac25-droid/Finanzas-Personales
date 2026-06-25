import { useMemo, useState } from 'react'
import { SegmentedControl } from '../components/SegmentedControl'
import { TecladoNumerico, aplicarTecla } from '../components/TecladoNumerico'
import { useToast } from '../components/Toast'
import { miles, hoyISO, fechaCorta } from '../lib/format'
import {
  CATEGORIAS_GASTO,
  CATEGORIAS_INGRESO,
  METODOS,
  colorCategoria,
  type Tipo,
  type Metodo,
  type Transaccion,
  type FijoVariable,
} from '../constants/categorias'
import type { NuevaTx } from '../hooks/useTransacciones'

// Recupera el último método usado (default = el último que usé)
function ultimoMetodo(): Metodo {
  const m = localStorage.getItem('ultimoMetodo') as Metodo | null
  return m && METODOS.includes(m) ? m : 'Nu'
}

export function Captura({
  itemsHoy,
  onGuardar,
  onEditar,
}: {
  itemsHoy: Transaccion[]
  onGuardar: (tx: NuevaTx) => Promise<void>
  onEditar: (tx: Transaccion) => void
}) {
  const { mostrar } = useToast()

  const [tipo, setTipo] = useState<Tipo>('Gasto')
  const [monto, setMonto] = useState('') // string mientras se teclea
  const [categoria, setCategoria] = useState<string>('')
  const [fijoVar, setFijoVar] = useState<FijoVariable | null>('Variable')
  const [clasif, setClasif] = useState<string | null>('Necesario')
  const [importancia, setImportancia] = useState<number | null>(null)

  // Detalles opcionales (colapsados)
  const [abierto, setAbierto] = useState(false)
  const [concepto, setConcepto] = useState('')
  const [metodo, setMetodo] = useState<Metodo>(ultimoMetodo)
  const [fecha, setFecha] = useState(hoyISO())

  const [guardando, setGuardando] = useState(false)

  const cats = tipo === 'Gasto' ? CATEGORIAS_GASTO : CATEGORIAS_INGRESO

  // Aplica autocompletado al elegir categoría
  function elegirCategoria(nombre: string) {
    setCategoria(nombre)
    const cat = cats.find((c) => c.nombre === nombre)
    if (!cat) return
    const d = cat.defaults
    setFijoVar(d.fijo_variable ?? null)
    setClasif(d.clasificacion ?? null)
    // Si el default es Innecesario, arranca importancia en 1; si no, sin importancia
    setImportancia(d.clasificacion === 'Innecesario' ? 1 : null)
  }

  // Al cambiar de tipo, limpia campos dependientes
  function cambiarTipo(t: Tipo) {
    setTipo(t)
    setCategoria('')
    setFijoVar(t === 'Gasto' ? 'Variable' : null)
    setClasif(t === 'Gasto' ? 'Necesario' : 'Regular')
    setImportancia(null)
  }

  function tecla(t: string) {
    setMonto((m) => aplicarTecla(m, t))
  }

  const montoNum = useMemo(() => Number(monto) || 0, [monto])
  const puedeGuardar = montoNum > 0 && categoria !== '' && !guardando

  async function guardar() {
    if (!puedeGuardar) return
    setGuardando(true)
    try {
      const tx: NuevaTx = {
        fecha,
        concepto: concepto.trim() || null,
        tipo,
        categoria,
        fijo_variable: tipo === 'Gasto' ? fijoVar : null,
        clasificacion: clasif,
        importancia: clasif === 'Innecesario' ? importancia : null,
        metodo,
        monto: montoNum,
      }
      await onGuardar(tx)
      localStorage.setItem('ultimoMetodo', metodo)
      mostrar('Guardado')
      // Limpia el monto y queda lista para el siguiente
      setMonto('')
      setConcepto('')
    } catch (e) {
      mostrar('Error al guardar')
      console.error(e)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-40">
      {/* MONTO + toggle: STICKY arriba para que el número siempre se vea al teclear */}
      <div className="sticky top-0 z-sticky -mx-5 bg-base/95 px-5 pb-3 pt-2 backdrop-blur safe-top">
        <div className="flex items-baseline justify-center gap-1 py-1">
          <span className="text-2xl font-medium text-tenue">$</span>
          <span
            className={`tabular text-5xl font-semibold tracking-tight ${
              montoNum > 0 ? 'text-principal' : 'text-tenue'
            }`}
          >
            {monto === '' ? '0' : miles(montoNum) + (monto.endsWith('.') ? '.' : '')}
          </span>
        </div>

        {/* Gasto / Ingreso */}
        <div className="mt-2">
          <SegmentedControl<Tipo>
            opciones={[
              { valor: 'Gasto', etiqueta: 'Gasto' },
              { valor: 'Ingreso', etiqueta: 'Ingreso' },
            ]}
            valor={tipo}
            onChange={cambiarTipo}
          />
        </div>
      </div>

      {/* Categorías como chips en una sola fila con scroll horizontal (ahorra alto) */}
      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
        {cats.map((c) => {
          const sel = c.nombre === categoria
          return (
            <button
              key={c.nombre}
              type="button"
              onClick={() => elegirCategoria(c.nombre)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition ${
                sel
                  ? 'border-acento bg-acento-bg text-principal'
                  : 'border-borde bg-surface text-secundario active:bg-elevated'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
              {c.nombre}
            </button>
          )
        })}
      </div>

      {/* Necesario / Innecesario (solo en gastos) */}
      {tipo === 'Gasto' && (
        <div className="mt-3">
          <SegmentedControl
            opciones={[
              { valor: 'Necesario', etiqueta: 'Necesario' },
              { valor: 'Innecesario', etiqueta: 'Innecesario' },
              { valor: 'Por revisar', etiqueta: 'Por revisar' },
            ]}
            valor={(clasif ?? 'Necesario') as string}
            onChange={(v) => {
              setClasif(v)
              setImportancia(v === 'Innecesario' ? importancia ?? 1 : null)
            }}
          />

          {/* Importancia 1/2/3 si es Innecesario */}
          {clasif === 'Innecesario' && (
            <div className="mt-3">
              <p className="mb-2 text-xs text-tenue">
                Importancia (1 muy importante · 3 poco)
              </p>
              <div className="flex gap-2">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setImportancia(n)}
                    className={`flex-1 rounded-full border py-2 text-sm font-medium transition ${
                      importancia === n
                        ? 'border-acento bg-acento text-white'
                        : 'border-borde bg-surface text-secundario'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Teclado numérico */}
      <div className="mt-3">
        <TecladoNumerico onTecla={tecla} />
      </div>

      {/* Más detalles (colapsado) */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setAbierto((a) => !a)}
          className="flex w-full items-center justify-between rounded-xl border border-borde bg-surface px-4 py-3 text-sm text-secundario"
        >
          Más detalles
          <span className={`transition ${abierto ? 'rotate-180' : ''}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>

        {abierto && (
          <div className="mt-3 space-y-3">
            <input
              type="text"
              value={concepto}
              onChange={(e) => setConcepto(e.target.value)}
              placeholder="Concepto (opcional)"
              className="w-full rounded-xl border border-borde bg-surface px-4 py-3 text-principal placeholder:text-tenue outline-none focus:border-acento"
            />
            <div>
              <p className="mb-2 text-xs text-tenue">Método</p>
              <div className="flex flex-wrap gap-2">
                {METODOS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMetodo(m)}
                    className={`rounded-full border px-3.5 py-2 text-sm transition ${
                      metodo === m
                        ? 'border-acento bg-acento-bg text-principal'
                        : 'border-borde bg-surface text-secundario'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs text-tenue">Fecha</p>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full rounded-xl border border-borde bg-surface px-4 py-3 text-principal outline-none focus:border-acento"
              />
            </div>
          </div>
        )}
      </div>

      {/* Movimientos del día */}
      <div className="mt-8">
        <h2 className="mb-3 text-sm font-medium text-secundario">Hoy</h2>
        {itemsHoy.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-borde px-4 py-6 text-center text-sm text-tenue">
            Aún no hay movimientos hoy — registra el primero
          </p>
        ) : (
          <ul className="space-y-1">
            {itemsHoy.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onEditar(t)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition active:bg-surface"
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorCategoria(t.categoria) }} />
                  <span className="min-w-0 flex-1 truncate text-principal">
                    {t.concepto || t.categoria}
                  </span>
                  <span className="text-xs text-tenue">{fechaCorta(t.fecha)}</span>
                  <span className={`tabular font-medium ${t.tipo === 'Ingreso' ? 'text-verde' : 'text-principal'}`}>
                    {t.tipo === 'Ingreso' ? '+' : '−'}
                    {miles(t.monto)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Botón Guardar fijo abajo, justo encima de la navegación inferior */}
      <div
        className="fixed inset-x-0 z-sticky border-t border-borde bg-base/95 px-5 py-3 backdrop-blur"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 60px)' }}
      >
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={guardar}
            disabled={!puedeGuardar}
            className={`w-full rounded-xl py-4 text-base font-semibold text-white transition active:scale-[0.98] ${
              puedeGuardar ? 'animate-pop bg-acento' : 'cursor-not-allowed bg-acento/40'
            }`}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
