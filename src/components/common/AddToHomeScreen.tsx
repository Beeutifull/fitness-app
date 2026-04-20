import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'

const DISMISSED_KEY = 'a2hs-dismissed-v1'

interface NavStandalone extends Navigator {
  standalone?: boolean
}

export function AddToHomeScreen() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as NavStandalone).standalone === true
    const dismissed = localStorage.getItem(DISMISSED_KEY) === '1'
    if (isIOS && !isStandalone && !dismissed) {
      setShow(true)
    }
  }, [])

  if (!show) return null

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, '1')
    setShow(false)
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 rounded-2xl bg-[var(--color-brand)] text-white p-4 shadow-xl">
      <div className="flex items-start gap-3">
        <span className="text-2xl">📲</span>
        <div className="flex-1">
          <p className="font-semibold">Dodaj na Home Screen</p>
          <p className="mt-1 text-sm opacity-95">
            Kroz Safari → dugme <strong>Share</strong> (↗️) → <strong>Add to Home Screen</strong>.
            Inače iOS briše bazu posle 7 dana neaktivnosti.
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="text-white/80 active:text-white"
          onClick={dismiss}
        >
          Razumeo, ne pokazuj više
        </Button>
      </div>
    </div>
  )
}
