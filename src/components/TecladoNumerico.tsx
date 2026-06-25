// Teclado numérico cómodo para el pulgar. Trabaja sobre el monto en string.
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del']

export function TecladoNumerico({
  onTecla,
}: {
  onTecla: (t: string) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {TECLAS.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onTecla(t)}
          className="flex h-12 items-center justify-center rounded-xl border border-borde bg-surface text-xl font-medium text-principal transition active:scale-95 active:bg-elevated"
          aria-label={t === 'del' ? 'Borrar' : t}
        >
          {t === 'del' ? (
            // Icono de borrar
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
              <line x1="18" y1="9" x2="12" y2="15" />
              <line x1="12" y1="9" x2="18" y2="15" />
            </svg>
          ) : (
            t
          )}
        </button>
      ))}
    </div>
  )
}

// Aplica una tecla a un monto en string (maneja punto decimal y borrado)
export function aplicarTecla(actual: string, tecla: string): string {
  if (tecla === 'del') return actual.slice(0, -1)
  if (tecla === '.') {
    if (actual.includes('.')) return actual
    return actual === '' ? '0.' : actual + '.'
  }
  // Evita ceros a la izquierda tipo "007"
  if (actual === '0') return tecla
  // Máximo 2 decimales
  const punto = actual.indexOf('.')
  if (punto !== -1 && actual.length - punto > 2) return actual
  return actual + tecla
}
