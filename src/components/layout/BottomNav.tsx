import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  label: string
  icon: string
  end?: boolean
}

const items: NavItem[] = [
  { to: '/', label: 'Početna', icon: '🏠', end: true },
  { to: '/workout', label: 'Trening', icon: '🏋️' },
  { to: '/food', label: 'Hrana', icon: '🍽️' },
  { to: '/progress', label: 'Progres', icon: '📊' },
  { to: '/profile', label: 'Profil', icon: '👤' },
]

export function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur safe-bottom safe-x"
      aria-label="Glavna navigacija"
    >
      <ul className="flex h-16 items-stretch justify-around">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium tracking-wide transition-colors',
                  isActive
                    ? 'text-[var(--color-brand)]'
                    : 'text-[var(--color-text-dim)] active:text-[var(--color-text)]',
                )
              }
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
