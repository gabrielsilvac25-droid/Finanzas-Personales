import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

interface ToastCtx {
  mostrar: (mensaje: string) => void
}

const Ctx = createContext<ToastCtx>({ mostrar: () => {} })

// Proveedor de toast sutil (confirmación al guardar, etc.)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [mensaje, setMensaje] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  const mostrar = useCallback((m: string) => {
    setMensaje(m)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMensaje(null), 1800)
  }, [])

  return (
    <Ctx.Provider value={{ mostrar }}>
      {children}
      {mensaje && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-toast flex justify-center px-4 safe-bottom">
          <div className="animate-toast rounded-full border border-borde bg-elevated px-4 py-2.5 text-sm font-medium text-principal shadow-lg">
            {mensaje}
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
