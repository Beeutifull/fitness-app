import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { AddToHomeScreen } from '@/components/common/AddToHomeScreen'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1 pb-24 safe-top safe-x">
        <Outlet />
      </main>
      <AddToHomeScreen />
      <BottomNav />
    </div>
  )
}
