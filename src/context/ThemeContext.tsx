import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Tema = 'dark' | 'light'

interface ThemeCtx {
  tema: Tema
  toggle: () => void
}

const Ctx = createContext<ThemeCtx>({ tema: 'dark', toggle: () => {} })

// Decide el tema inicial: lo guardado > preferencia del sistema > oscuro por defecto
function temaInicial(): Tema {
  const guardado = localStorage.getItem('tema') as Tema | null
  if (guardado === 'dark' || guardado === 'light') return guardado
  if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'
  return 'dark'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', tema === 'dark')
    localStorage.setItem('tema', tema)
    // Ajusta el color de la barra de estado de Android al tema actual
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', tema === 'dark' ? '#0D0E12' : '#FAFAFA')
  }, [tema])

  const toggle = () => setTema((t) => (t === 'dark' ? 'light' : 'dark'))

  return <Ctx.Provider value={{ tema, toggle }}>{children}</Ctx.Provider>
}

export const useTema = () => useContext(Ctx)
