import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Transaccion } from '../constants/categorias'

// Datos para crear una transacción (sin id/user_id/created_at)
export type NuevaTx = Omit<Transaccion, 'id' | 'user_id' | 'created_at'>

// Calcula el primer y último día del mes (AAAA-MM) para filtrar por rango
function rangoMes(mes: string): { desde: string; hasta: string } {
  const [a, m] = mes.split('-').map(Number)
  const desde = `${mes}-01`
  const ultimo = new Date(a, m, 0).getDate() // día 0 del mes siguiente = último del actual
  const hasta = `${mes}-${String(ultimo).padStart(2, '0')}`
  return { desde, hasta }
}

// Carga y gestiona las transacciones de un mes concreto
export function useTransacciones(mes: string) {
  const [items, setItems] = useState<Transaccion[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    const { desde, hasta } = rangoMes(mes)
    const { data, error } = await supabase
      .from('transacciones')
      .select('*')
      .gte('fecha', desde)
      .lte('fecha', hasta)
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setItems((data ?? []) as Transaccion[])
    setCargando(false)
  }, [mes])

  useEffect(() => {
    cargar()
  }, [cargar])

  // Crear (el user_id lo pone la policy/columna por defecto = auth.uid() vía sesión)
  const crear = useCallback(
    async (tx: NuevaTx) => {
      const { data: userData } = await supabase.auth.getUser()
      const user_id = userData.user?.id
      const { data, error } = await supabase
        .from('transacciones')
        .insert([{ ...tx, user_id }])
        .select()
        .single()
      if (error) throw error
      // Si la nueva tx cae en el mes visible, la añadimos arriba
      if (data && (data as Transaccion).fecha.slice(0, 7) === mes) {
        setItems((prev) => [data as Transaccion, ...prev])
      }
      return data as Transaccion
    },
    [mes]
  )

  const actualizar = useCallback(async (id: string, cambios: Partial<NuevaTx>) => {
    const { data, error } = await supabase
      .from('transacciones')
      .update(cambios)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    setItems((prev) => prev.map((t) => (t.id === id ? (data as Transaccion) : t)))
    return data as Transaccion
  }, [])

  const borrar = useCallback(async (id: string) => {
    const { error } = await supabase.from('transacciones').delete().eq('id', id)
    if (error) throw error
    setItems((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { items, cargando, error, crear, actualizar, borrar, recargar: cargar }
}
