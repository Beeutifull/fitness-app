import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'
import { Button, Card } from '@/components/ui'

export default function FoodScanner() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const readerRef = useRef<BrowserMultiFormatReader | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'starting' | 'scanning' | 'found'>(
    'idle',
  )
  const [lastCode, setLastCode] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const hints = new Map()
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_128,
    ])
    const reader = new BrowserMultiFormatReader(hints)
    readerRef.current = reader

    ;(async () => {
      try {
        setStatus('starting')
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        })
        if (!active) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play()
        setStatus('scanning')

        reader.decodeFromVideoElement(video, (result) => {
          if (!active) return
          if (result) {
            const text = result.getText()
            if (text === lastCode) return
            setLastCode(text)
            setStatus('found')
            if ('vibrate' in navigator) {
              try {
                navigator.vibrate(80)
              } catch {
                // ignore
              }
            }
            // Short delay so user sees the "found" state, then navigate.
            window.setTimeout(() => {
              if (!active) return
              navigate(`/food/add?barcode=${encodeURIComponent(text)}`, {
                replace: true,
              })
            }, 400)
          }
        })
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Ne mogu da pokrenem kameru'
        setError(msg)
        setStatus('idle')
      }
    })()

    return () => {
      active = false
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      try {
        ;(readerRef.current as unknown as { reset?: () => void })?.reset?.()
      } catch {
        // ignore
      }
    }
  }, [navigate, lastCode])

  return (
    <div className="flex min-h-dvh flex-col bg-black text-white safe-top safe-x">
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          playsInline
          muted
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-40 w-4/5 max-w-md rounded-2xl border-2 border-[var(--color-brand)] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
        </div>
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <Button
            variant="secondary"
            onClick={() => navigate('/food/add', { replace: true })}
          >
            ← Nazad
          </Button>
          <span className="rounded-full bg-black/60 px-3 py-1 text-xs uppercase tracking-wide">
            {status === 'scanning' && 'Skeniram...'}
            {status === 'starting' && 'Startujem kameru...'}
            {status === 'found' && '✓ Pronašao'}
            {status === 'idle' && error && 'Greška'}
          </span>
        </div>
      </div>

      {error && (
        <Card className="m-4 border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10">
          <p className="text-sm">
            <span className="font-semibold text-[var(--color-danger)]">
              Kamera nije dostupna.
            </span>{' '}
            Razlog: {error}
          </p>
          <p className="mt-2 text-xs text-[var(--color-text-dim)]">
            Proveri dozvolu za kameru u Safari podešavanjima i pokušaj ponovo.
            Alternativa: ručno dodaj barcode ili koristi pretragu.
          </p>
        </Card>
      )}

      {lastCode && (
        <div className="p-4 text-center">
          <p className="text-xs text-[var(--color-text-dim)]">Barcode</p>
          <p className="font-mono text-lg tabular-nums">{lastCode}</p>
        </div>
      )}
    </div>
  )
}
