export type Pestana = 'capturar' | 'resumen'

// Navegación inferior fija con 2 pestañas, al alcance del pulgar.
export function NavInferior({
  activa,
  onCambio,
}: {
  activa: Pestana
  onCambio: (p: Pestana) => void
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-nav border-t border-borde bg-base/90 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md">
        <Tab activa={activa === 'capturar'} onClick={() => onCambio('capturar')} etiqueta="Capturar">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </Tab>
        <Tab activa={activa === 'resumen'} onClick={() => onCambio('resumen')} etiqueta="Resumen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        </Tab>
      </div>
    </nav>
  )
}

function Tab({
  activa,
  onClick,
  etiqueta,
  children,
}: {
  activa: boolean
  onClick: () => void
  etiqueta: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition ${
        activa ? 'text-acento' : 'text-tenue'
      }`}
    >
      {children}
      {etiqueta}
    </button>
  )
}
