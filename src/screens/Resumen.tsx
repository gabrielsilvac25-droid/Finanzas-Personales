import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '../components/Card'
import { pesos } from '../lib/format'
import { colorCategoria, type Transaccion } from '../constants/categorias'
import { calcularResumen, type Salud } from '../lib/calculos'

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
}: {
  items: Transaccion[]
  meses: string[]
  mesSel: string
  onMes: (m: string) => void
}) {
  const r = useMemo(() => calcularResumen(items), [items])

  // % de cada parte (evita dividir entre 0)
  const pct = (parte: number, total: number) => (total === 0 ? 0 : Math.round((parte / total) * 100))
  const innecPctGasto = r.gastos === 0 ? 0 : r.innecesario / r.gastos

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-6 safe-top">
      {/* Selector de mes */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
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
              <Leyenda color="#8AADF4" etiqueta="Fijo" monto={r.fijo} pct={pct(r.fijo, r.gastos)} />
              <Leyenda color="#C6A0F6" etiqueta="Variable" monto={r.variable} pct={pct(r.variable, r.gastos)} alinearDerecha />
            </div>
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
              <Leyenda color="#A6DA95" etiqueta="Necesario" monto={r.necesario} pct={pct(r.necesario, r.gastos)} />
              <Leyenda color="#F0A8C0" etiqueta="Innecesario" monto={r.innecesario} pct={pct(r.innecesario, r.gastos)} alinearDerecha />
            </div>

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
              <div className="space-y-2.5">
                {([1, 2, 3] as const).map((n) => (
                  <div key={n} className="flex items-center gap-3">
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
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-tenue">
                El nivel 3 es lo más fácil de recortar.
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
                  <Bar dataKey="monto" radius={[0, 6, 6, 0]} barSize={20}>
                    {r.porCategoria.map((c) => (
                      <Cell key={c.categoria} fill={colorCategoria(c.categoria)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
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
}: {
  color: string
  etiqueta: string
  monto: number
  pct: number
  alinearDerecha?: boolean
}) {
  return (
    <div className={alinearDerecha ? 'text-right' : ''}>
      <div className={`flex items-center gap-1.5 ${alinearDerecha ? 'justify-end' : ''}`}>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-tenue">{etiqueta}</span>
      </div>
      <p className="tabular mt-0.5 font-medium text-principal">{pesos(monto)} · {pct}%</p>
    </div>
  )
}

// "2026-06" -> "Jun" (mes corto para los chips selector)
function etiquetaMesCorta(mes: string): string {
  const cortos = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const [a, m] = mes.split('-')
  return `${cortos[Number(m) - 1]} ${a.slice(2)}`
}
