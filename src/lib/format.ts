// Utilidades de formato y fechas. Todo en MXN.

// Formatea un monto como $#,##0 (sin decimales), p.ej. 1500 -> "$1,500"
export function pesos(monto: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(monto)
}

// Solo el número con separador de miles, sin símbolo (para el input grande)
export function miles(monto: number): string {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(monto)
}

// Devuelve la fecha de hoy en formato YYYY-MM-DD (zona local)
export function hoyISO(): string {
  const d = new Date()
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

// Mes (AAAA-MM) a partir de una fecha YYYY-MM-DD
export function mesDe(fecha: string): string {
  return fecha.slice(0, 7)
}

// Mes actual en formato AAAA-MM
export function mesActual(): string {
  return hoyISO().slice(0, 7)
}

// Nombre legible de un mes AAAA-MM, p.ej. "2026-06" -> "Junio 2026"
const NOMBRES_MES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
export function mesLegible(mes: string): string {
  const [a, m] = mes.split('-')
  return `${NOMBRES_MES[Number(m) - 1]} ${a}`
}

// Día y mes corto, p.ej. "2026-06-24" -> "24 jun"
export function fechaCorta(fecha: string): string {
  const cortos = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  const [, m, d] = fecha.split('-')
  return `${Number(d)} ${cortos[Number(m) - 1]}`
}
