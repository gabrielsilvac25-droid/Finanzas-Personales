// Tipos del dominio y categorías precargadas (editables aquí).

export type Tipo = 'Ingreso' | 'Gasto'
export type FijoVariable = 'Fijo' | 'Variable'
export type ClasifIngreso = 'Regular' | 'Irregular' | 'Extraordinario'
export type ClasifGasto = 'Necesario' | 'Innecesario' | 'Por revisar'
export type Metodo = 'Nu' | 'BBVA débito' | 'BBVA crédito' | 'Efectivo'

export interface Transaccion {
  id: string
  user_id: string
  fecha: string // YYYY-MM-DD
  concepto: string | null
  tipo: Tipo
  categoria: string
  fijo_variable: FijoVariable | null
  clasificacion: string | null
  importancia: number | null // 1 | 2 | 3 (solo si Innecesario)
  metodo: Metodo | null
  monto: number
  created_at?: string
}

export const METODOS: Metodo[] = ['Nu', 'BBVA débito', 'BBVA crédito', 'Efectivo']

// Categoría con su puntito de color (paleta suave, no chillante).
export interface Categoria {
  nombre: string
  color: string
  // Valores por defecto al elegirla (autocompletado para capturar rápido)
  defaults: {
    tipo: Tipo
    fijo_variable?: FijoVariable
    clasificacion?: ClasifIngreso | ClasifGasto
  }
}

export const CATEGORIAS_GASTO: Categoria[] = [
  { nombre: 'Gasolina',       color: '#F5A97F', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Necesario' } },
  { nombre: 'Estacionamiento',color: '#EED49F', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Necesario' } },
  { nombre: 'Suscripciones',  color: '#8AADF4', defaults: { tipo: 'Gasto', fijo_variable: 'Fijo',     clasificacion: 'Necesario' } },
  { nombre: 'Restaurantes',   color: '#F0A8C0', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Innecesario' } },
  { nombre: 'Citas/Salidas',  color: '#C6A0F6', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Innecesario' } },
  { nombre: 'Compras/Ropa',   color: '#7DC4E4', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Innecesario' } },
  { nombre: 'Entretenimiento',color: '#F5BDE6', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Innecesario' } },
  { nombre: 'Coche',          color: '#A6DA95', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Necesario' } },
  { nombre: 'Despensa',       color: '#8BD5CA', defaults: { tipo: 'Gasto', fijo_variable: 'Variable', clasificacion: 'Necesario' } },
  { nombre: 'Otros',          color: '#B8B8C0', defaults: { tipo: 'Gasto' } },
]

export const CATEGORIAS_INGRESO: Categoria[] = [
  { nombre: 'Sueldo',         color: '#A6DA95', defaults: { tipo: 'Ingreso', clasificacion: 'Regular' } },
  { nombre: 'Freelance',      color: '#8AADF4', defaults: { tipo: 'Ingreso', clasificacion: 'Irregular' } },
  { nombre: 'Otros ingresos', color: '#B8B8C0', defaults: { tipo: 'Ingreso', clasificacion: 'Extraordinario' } },
]

// Busca una categoría por nombre en ambas listas (para pintar su puntito de color)
export function colorCategoria(nombre: string): string {
  const todas = [...CATEGORIAS_GASTO, ...CATEGORIAS_INGRESO]
  return todas.find((c) => c.nombre === nombre)?.color ?? '#B8B8C0'
}
