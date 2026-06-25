import type { Transaccion } from '../constants/categorias'

// Exporta una lista de transacciones a un archivo CSV que se abre en Excel / Google Sheets.
export function exportarCSV(items: Transaccion[], mes: string) {
  const encabezados = [
    'Fecha',
    'Tipo',
    'Categoría',
    'Concepto',
    'Fijo/Variable',
    'Clasificación',
    'Importancia',
    'Método',
    'Monto',
  ]

  // Escapa un valor para CSV (comillas y comas)
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }

  const filas = items.map((t) =>
    [
      t.fecha,
      t.tipo,
      t.categoria,
      t.concepto ?? '',
      t.fijo_variable ?? '',
      t.clasificacion ?? '',
      t.importancia ?? '',
      t.metodo ?? '',
      t.monto,
    ]
      .map(esc)
      .join(',')
  )

  // BOM (﻿) para que Excel respete los acentos
  const csv = '﻿' + [encabezados.join(','), ...filas].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `finanzas-${mes}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
