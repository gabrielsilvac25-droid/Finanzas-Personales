import type { ReactNode } from 'react'

// Tarjeta base: superficie, borde sutil, esquinas 16px, buen padding.
// En claro lleva sombra muy suave; en oscuro solo el borde (vía tokens).
export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-borde bg-surface p-5 ${className}`}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {children}
    </div>
  )
}
