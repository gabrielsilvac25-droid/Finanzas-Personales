import { useEffect, useMemo, useRef, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '../components/Card'
import { pesos, fechaCorta } from '../lib/format'
import { colorCategoria, type Transaccion } from '../constants/categorias'
import { calcularResumen, type Salud } from '../lib/calculos'
import { exportarCSV } from '../lib/exportar'

// Color e icono del semáforo de salud
const SALUD_COLOR: Record<Salud, string> = {
  'En riesgo': '#EF4444',
  Estable: '#F59E0B',
  Saludable: '#22C55E',
}

export function Resumen({
  items,
  meses,
  mesSel,
  onMes,
  onEditar,
}: {
  items: Transaccion[]
  meses: string[]
  mesSel: string
  onMes: (m: string) => void
  onEditar: (tx: Transaccion) => void
}) {
  const r = useMemo(() => calcularResumen(items), [items])

  // % de cada parte (evita dividir entre 0)
  const pct = (parte: number, total: number) => (total === 0 ? 0 : Math.round((parte / total) * 100))
  const innecPctGasto = r.gastos === 0 ? 0 : r.innecesario / r.gastos

  // Filtro para "desglosar" cada aspecto: al tocar un segmento, la lista de
  // movimientos de abajo muestra solo esos (p.ej. solo los gastos Fijos).
  const [filtro, setFiltro] = useState<Filtro | null>(null)
  // Si se vuelve a tocar el mismo filtro, se quita (toggle)
  const aplicar = (f: Filtro) =>
    setFiltro((actual) => (igualFiltro(actual, f) ? null : f))
  const itemsFiltrados = useMemo(
    () => items.filter((t) => coincideFiltro(t, filtro)),
    [items, filtro]
  )

  // Al activar un filtro, baja suavemente a la lista de movimientos
  const refLista = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (filtro) refLista.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [filtro])

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-6 safe-top">
      {/* Selector de mes + exportar */}
      <div className="mb-4 flex items-center gap-2">
        <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
          {meses.map((m) => {
          const sel = m === mesSel
          return (
            <button
              key={m}
              type="button"
              onClick={() => onMes(m)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
                sel ? 'border-acento bg-acento-bg text-principal' : 'border-borde bg-surface text-secundario'
              }`}
            >
                {etiquetaMesCorta(m)}
              </button>
            )
          })}
        </div>
        {/* Exportar a CSV (se abre en Excel / Google Sheets) */}
        <button
          type="button"
          onClick={() => exportarCSV(items, mesSel)}
          disabled={items.length === 0}
          aria-label="Exportar a Excel"
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-borde bg-surface px-3 py-2 text-sm text-secundario transition active:bg-elevated disabled:opacity-40"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Exportar
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-borde px-4 py-10 text-center text-sm text-tenue">
          Sin movimientos en este mes
        </p>
      ) : (
        <div className="space-y-4">
          {/* HÉROE: Balance + salud */}
          <Card>
            <p className="text-sm text-secundario">Balance del mes</p>
            <div className="mt-1 flex items-end justify-between">
              <p className={`tabular text-4xl font-semibold tracking-tight ${r.balance >= 0 ? 'text-verde' : 'text-rojo'}`}>
                {r.balance < 0 ? '−' : ''}{pesos(Math.abs(r.balance))}
              </p>
              <span
                className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ backgroundColor: SALUD_COLOR[r.salud] + '22', color: SALUD_COLOR[r.salud] }}
              >
                {r.salud}
              </span>
            </div>
            <div className="mt-4 flex gap-6 border-t border-borde pt-4">
              <div>
                <p className="text-xs text-tenue">Ingresos</p>
                <p className="tabular mt-0.5 font-medium text-principal">{pesos(r.ingresos)}</p>
              </div>
              <div>
                <p className="text-xs text-tenue">Gastos</p>
                <p className="tabular mt-0.5 font-medium text-principal">{pesos(r.gastos)}</p>
              </div>
              <div>
                <p className="text-xs text-tenue">Balance %</p>
                <p className="tabular mt-0.5 font-medium text-principal">{Math.round(r.balancePct * 100)}%</p>
              </div>
            </div>
          </Card>

          {/* Fijo vs Variable */}
          <Card>
            <p className="mb-3 text-sm font-medium text-secundario">Fijo vs Variable</p>
            <BarraDividida
              partes={[
                { valor: r.fijo, color: '#8AADF4', etiqueta: 'Fijo' },
                { valor: r.variable, color: '#C6A0F6', etiqueta: 'Variable' },
              ]}
            />
            <div className="mt-3 flex justify-between text-sm">
              <Leyenda
                color="#8AADF4" etiqueta="Fijo" monto={r.fijo} pct={pct(r.fijo, r.gastos)}
                onClick={() => aplicar({ campo: 'fijo_variable', valor: 'Fijo', etiqueta: 'Gastos fijos' })}
                activo={igualFiltro(filtro, { campo: 'fijo_variable', valor: 'Fijo', etiqueta: '' })}
              />
              <Leyenda
                color="#C6A0F6" etiqueta="Variable" monto={r.variable} pct={pct(r.variable, r.gastos)} alinearDerecha
                onClick={() => aplicar({ campo: 'fijo_variable', valor: 'Variable', etiqueta: 'Gastos variables' })}
                activo={igualFiltro(filtro, { campo: 'fijo_variable', valor: 'Variable', etiqueta: '' })}
              />
            </div>
            <p className="mt-2 text-center text-xs text-tenue">Toca para ver el detalle abajo</p>
          </Card>

          {/* Necesario vs Innecesario con límite del 50% */}
          <Card>
            <p className="mb-3 text-sm font-medium text-secundario">Necesario vs Innecesario</p>
            <BarraDividida
              partes={[
                { valor: r.necesario, color: '#A6DA95', etiqueta: 'Necesario' },
                { valor: r.innecesario, color: '#F0A8C0', etiqueta: 'Innecesario' },
                { valor: r.porRevisar, color: '#B8B8C0', etiqueta: 'Por revisar' },
              ]}
            />
            <div className="mt-3 flex justify-between text-sm">
              <Leyenda
                color="#A6DA95" etiqueta="Necesario" monto={r.necesario} pct={pct(r.necesario, r.gastos)}
                onClick={() => aplicar({ campo: 'clasificacion', valor: 'Necesario', etiqueta: 'Gastos necesarios' })}
                activo={igualFiltro(filtro, { campo: 'clasificacion', valor: 'Necesario', etiqueta: '' })}
              />
              <Leyenda
                color="#F0A8C0" etiqueta="Innecesario" monto={r.innecesario} pct={pct(r.innecesario, r.gastos)} alinearDerecha
                onClick={() => aplicar({ campo: 'clasificacion', valor: 'Innecesario', etiqueta: 'Gastos innecesarios' })}
                activo={igualFiltro(filtro, { campo: 'clasificacion', valor: 'Innecesario', etiqueta: '' })}
              />
            </div>
            {r.porRevisar > 0 && (
              <div className="mt-1 flex justify-center text-sm">
                <Leyenda
                  color="#B8B8C0" etiqueta="Por revisar" monto={r.porRevisar} pct={pct(r.porRevisar, r.gastos)}
                  onClick={() => aplicar({ campo: 'clasificacion', valor: 'Por revisar', etiqueta: 'Por revisar' })}
                  activo={igualFiltro(filtro, { campo: 'clasificacion', valor: 'Por revisar', etiqueta: '' })}
                />
              </div>
            )}

            {/* Barra de progreso hacia el límite del 50% */}
            <div className="mt-4 border-t border-borde pt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-tenue">Innecesario sobre el gasto</span>
                <span className={innecPctGasto > 0.5 ? 'text-rojo' : 'text-verde'}>
                  {Math.round(innecPctGasto * 100)}% / 50%
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(innecPctGasto * 100, 100)}%`,
                    backgroundColor: innecPctGasto > 0.5 ? '#EF4444' : '#22C55E',
                  }}
                />
                {/* Marca del 50% */}
                <div className="absolute inset-y-0 left-1/2 w-px bg-principal/30" />
              </div>
            </div>
          </Card>

          {/* Innecesario por importancia */}
          {r.innecesario > 0 && (
            <Card>
              <p className="mb-3 text-sm font-medium text-secundario">Innecesario por importancia</p>
              <div className="space-y-1">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => aplicar({ campo: 'importancia', valor: String(n), etiqueta: `Innecesario nivel ${n}` })}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 -mx-2 transition ${
                      igualFiltro(filtro, { campo: 'importancia', valor: String(n), etiqueta: '' }) ? 'bg-acento-bg' : 'active:bg-elevated'
                    }`}
                  >
                    <span className="w-5 text-sm text-tenue">{n}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct(r.innecImportancia[n], r.innecesario)}%`,
                          backgroundColor: n === 3 ? '#F59E0B' : '#C6A0F6',
                        }}
                      />
                    </div>
                    <span className="tabular w-20 text-right text-sm text-principal">{pesos(r.innecImportancia[n])}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-tenue">
                El nivel 3 es lo más fácil de recortar. Toca un nivel para ver el detalle.
              </p>
            </Card>
          )}

          {/* Gasto por categoría */}
          {r.porCategoria.length > 0 && (
            <Card>
              <p className="mb-3 text-sm font-medium text-secundario">Gasto por categoría</p>
              <ResponsiveContainer width="100%" height={r.porCategoria.length * 38 + 10}>
                <BarChart
                  data={r.porCategoria}
                  layout="vertical"
                  margin={{ left: 0, right: 12, top: 0, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="categoria"
                    width={96}
                    tick={{ fontSize: 12, fill: 'var(--c-text-2)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--c-accent-bg)' }}
                    formatter={(v: number) => [pesos(v), 'Gasto']}
                    contentStyle={{
                      background: 'var(--c-elevated)',
                      border: '1px solid var(--c-border)',
                      borderRadius: 12,
                      color: 'var(--c-text)',
                    }}
                  />
                  <Bar
                    dataKey="monto"
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                    cursor="pointer"
                    onClick={(d: { categoria?: string }) =>
                      d.categoria &&
                      aplicar({ campo: 'categoria', valor: d.categoria, etiqueta: d.categoria })
                    }
                  >
                    {r.porCategoria.map((c) => (
                      <Cell key={c.categoria} fill={colorCategoria(c.categoria)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <p className="mt-1 text-center text-xs text-tenue">Toca una barra para ver el detalle</p>
            </Card>
          )}

          {/* Movimientos del mes (tocar para editar; se filtra al tocar un segmento arriba) */}
          <div ref={refLista} className="scroll-mt-4" />
          <Card>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-secundario">
                {filtro ? filtro.etiqueta : 'Movimientos del mes'}
                <span className="ml-1.5 text-xs text-tenue">({itemsFiltrados.length})</span>
              </p>
              {filtro && (
                <button
                  type="button"
                  onClick={() => setFiltro(null)}
                  className="flex items-center gap-1 rounded-full bg-acento-bg px-2.5 py-1 text-xs font-medium text-acento"
                >
                  Quitar filtro
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
            {itemsFiltrados.length === 0 ? (
              <p className="py-4 text-center text-sm text-tenue">Nada en esta selección</p>
            ) : (
              <ul className="-mx-2">
                {itemsFiltrados.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => onEditar(t)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition active:bg-elevated"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorCategoria(t.categoria) }} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-principal">{t.concepto || t.categoria}</span>
                        <span className="text-xs text-tenue">{fechaCorta(t.fecha)} · {t.categoria}</span>
                      </span>
                      <span className={`tabular shrink-0 font-medium ${t.tipo === 'Ingreso' ? 'text-verde' : 'text-principal'}`}>
                        {t.tipo === 'Ingreso' ? '+' : '−'}{pesos(t.monto)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}

// Barra horizontal dividida en partes proporcionales
function BarraDividida({ partes }: { partes: { valor: number; color: string; etiqueta: string }[] }) {
  const total = partes.reduce((s, p) => s + p.valor, 0)
  return (
    <div className="flex h-3 overflow-hidden rounded-full bg-elevated">
      {total > 0 &&
        partes.map(
          (p) =>
            p.valor > 0 && (
              <div
                key={p.etiqueta}
                style={{ width: `${(p.valor / total) * 100}%`, backgroundColor: p.color }}
                title={p.etiqueta}
              />
            )
        )}
    </div>
  )
}

function Leyenda({
  color,
  etiqueta,
  monto,
  pct,
  alinearDerecha,
  onClick,
  activo,
}: {
  color: string
  etiqueta: string
  monto: number
  pct: number
  alinearDerecha?: boolean
  onClick?: () => void
  activo?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-2 py-1 -mx-2 text-left transition ${alinearDerecha ? 'text-right' : ''} ${
        activo ? 'bg-acento-bg' : 'active:bg-elevated'
      }`}
    >
      <div className={`flex items-center gap-1.5 ${alinearDerecha ? 'justify-end' : ''}`}>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-tenue">{etiqueta}</span>
      </div>
      <p className="tabular mt-0.5 font-medium text-principal">{pesos(monto)} · {pct}%</p>
    </button>
  )
}

// ---- Filtro para desglosar cada aspecto del resumen ----
// 'campo' indica por qué columna se filtra; 'valor' el valor concreto.
export type Filtro = {
  campo: 'fijo_variable' | 'clasificacion' | 'importancia' | 'categoria'
  valor: string
  etiqueta: string // texto que se muestra en el chip activo
}

function igualFiltro(a: Filtro | null, b: Filtro): boolean {
  return !!a && a.campo === b.campo && a.valor === b.valor
}

// ¿La transacción entra en el filtro activo? (sin filtro = todas)
function coincideFiltro(t: Transaccion, f: Filtro | null): boolean {
  if (!f) return true
  if (f.campo === 'categoria') return t.categoria === f.valor
  if (t.tipo !== 'Gasto') return false
  if (f.campo === 'fijo_variable') return t.fijo_variable === f.valor
  if (f.campo === 'clasificacion') return t.clasificacion === f.valor
  if (f.campo === 'importancia')
    return t.clasificacion === 'Innecesario' && (t.importancia ?? 3) === Number(f.valor)
  return true
}

// "2026-06" -> "Jun" (mes corto para los chips selector)
function etiquetaMesCorta(mes: string): string {
  const cortos = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const [a, m] = mes.split('-')
  return `${cortos[Number(m) - 1]} ${a.slice(2)}`
}
