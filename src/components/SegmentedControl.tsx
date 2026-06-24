// Control segmentado tipo iOS (p.ej. Gasto / Ingreso).
export function SegmentedControl<T extends string>({
  opciones,
  valor,
  onChange,
}: {
  opciones: { valor: T; etiqueta: string }[]
  valor: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex rounded-xl border border-borde bg-surface p-1">
      {opciones.map((o) => {
        const activo = o.valor === valor
        return (
          <button
            key={o.valor}
            type="button"
            onClick={() => onChange(o.valor)}
            className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition ${
              activo
                ? 'bg-acento text-white shadow-sm'
                : 'text-secundario active:text-principal'
            }`}
          >
            {o.etiqueta}
          </button>
        )
      })}
    </div>
  )
}
