import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useProfile } from '@/db/hooks'

export interface RequireProfileProps {
  children: ReactNode
}

export function RequireProfile({ children }: RequireProfileProps) {
  const profile = useProfile()

  if (profile === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div
          aria-label="Učitava se"
          className="size-8 rounded-full border-2 border-[var(--color-brand)] border-r-transparent animate-spin"
        />
      </div>
    )
  }

  if (profile === null) {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}
