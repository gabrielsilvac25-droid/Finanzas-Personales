import type { Transaccion } from '../constants/categorias'

// Estado de salud según el balance %
export type Salud = 'En riesgo' | 'Estable' | 'Saludable'

export interface ResumenMes {
  ingresos: number
  gastos: number
  balance: number
  balancePct: number // 0 si ingresos = 0
  salud: Salud
  fijo: number
  variable: number
  necesario: number
  innecesario: number
  porRevisar: number
  // Innecesario desglosado por importancia (1, 2, 3)
  innecImportancia: { 1: number; 2: number; 3: number }
  // Gasto agrupado por categoría, ordenado de mayor a menor
  porCategoria: { categoria: string; monto: number }[]
}

// Clasifica la salud con el semáforo pedido
export function saludDe(balancePct: number): Salud {
  if (balancePct < 0) return 'En riesgo'
  if (balancePct < 0.1) return 'Estable'
  return 'Saludable'
}

// Calcula todo el resumen del mes a partir de las transacciones ya filtradas
export function calcularResumen(txs: Transaccion[]): ResumenMes {
  let ingresos = 0
  let gastos = 0
  let fijo = 0
  let variable = 0
  let necesario = 0
  let innecesario = 0
  let porRevisar = 0
  const innecImportancia = { 1: 0, 2: 0, 3: 0 }
  const catMap = new Map<string, number>()

  for (const t of txs) {
    if (t.tipo === 'Ingreso') {
      ingresos += t.monto
      continue
    }
    // Gastos
    gastos += t.monto
    if (t.fijo_variable === 'Fijo') fijo += t.monto
    else if (t.fijo_variable === 'Variable') variable += t.monto

    if (t.clasificacion === 'Necesario') necesario += t.monto
    else if (t.clasificacion === 'Innecesario') {
      innecesario += t.monto
      const imp = (t.importancia ?? 3) as 1 | 2 | 3
      innecImportancia[imp] += t.monto
    } else if (t.clasificacion === 'Por revisar') porRevisar += t.monto

    catMap.set(t.categoria, (catMap.get(t.categoria) ?? 0) + t.monto)
  }

  const balance = ingresos - gastos
  const balancePct = ingresos === 0 ? 0 : balance / ingresos

  const porCategoria = [...catMap.entries()]
    .map(([categoria, monto]) => ({ categoria, monto }))
    .sort((a, b) => b.monto - a.monto)

  return {
    ingresos,
    gastos,
    balance,
    balancePct,
    salud: saludDe(balancePct),
    fijo,
    variable,
    necesario,
    innecesario,
    porRevisar,
    innecImportancia,
    porCategoria,
  }
}
