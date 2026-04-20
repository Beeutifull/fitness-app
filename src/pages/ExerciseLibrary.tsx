import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Input } from '@/components/ui'
import { catalogCount, loadCatalogIfNeeded, searchCatalogByName } from '@/lib/exercises/catalog'
import type { ExerciseCatalogItem } from '@/db/types'

export default function ExerciseLibrary() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ExerciseCatalogItem[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [total, setTotal] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setStatus('loading')
      try {
        await loadCatalogIfNeeded()
        if (cancelled) return
        const n = await catalogCount()
        setTotal(n)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (status !== 'ready') return
      if (query.trim().length < 2) {
        setResults([])
        return
      }
      const res = await searchCatalogByName(query, 30)
      if (!cancelled) setResults(res)
    })()
    return () => {
      cancelled = true
    }
  }, [query, status])

  return (
    <div className="flex min-h-dvh flex-col p-4 gap-4 safe-top safe-x pb-24">
      <div>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          ← Nazad
        </Button>
      </div>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">Katalog vežbi</h1>
        <p className="mt-1 text-sm text-[var(--color-text-dim)]">
          {status === 'loading'
            ? 'Učitava se baza...'
            : status === 'ready'
              ? `${total} vežbi dostupno`
              : status === 'error'
                ? 'Greška pri učitavanju'
                : ''}
        </p>
      </header>

      <Input
        placeholder="Traži po imenu (npr. press, row, squat)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {status === 'ready' && query.trim().length < 2 && (
        <Card>
          <p className="text-sm text-[var(--color-text-dim)]">
            Ukucaj bar 2 karaktera za pretragu.
          </p>
        </Card>
      )}

      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((ex) => (
            <Card key={ex.externalId} padded={false} className="p-3">
              <div className="flex items-start gap-3">
                {ex.images[0] && (
                  <div className="size-16 overflow-hidden rounded-lg bg-[var(--color-surface-2)] flex-shrink-0">
                    <img
                      src={ex.images[0]}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{ex.name}</h3>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {ex.equipment && (
                      <Badge tone="neutral">{ex.equipment}</Badge>
                    )}
                    {!ex.aclSafe && <Badge tone="danger">ACL-rizik</Badge>}
                    {ex.level && <Badge tone="info">{ex.level}</Badge>}
                  </div>
                  {ex.primaryMuscles.length > 0 && (
                    <p className="mt-1 text-xs text-[var(--color-text-dim)] truncate">
                      {ex.primaryMuscles.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {status === 'error' && (
        <Card className="border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10">
          <p className="text-sm text-[var(--color-text-dim)]">
            Nije moguće učitati online bazu. Proveri konekciju.
          </p>
        </Card>
      )}
    </div>
  )
}
