import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, Card } from '@/components/ui'
import { useCatalogExercise } from '@/db/hooks'
import { loadCatalogIfNeeded } from '@/lib/exercises/catalog'
import { findTemplateExercise } from '@/lib/plan/templates'

export default function ExerciseDetail() {
  const { templateId } = useParams<{ templateId: string }>()
  const navigate = useNavigate()
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'loaded' | 'error'>(
    'idle',
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoadState('loading')
      try {
        await loadCatalogIfNeeded()
        if (!cancelled) setLoadState('loaded')
      } catch {
        if (!cancelled) setLoadState('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const template = templateId ? findTemplateExercise(templateId) : undefined
  const catalog = useCatalogExercise(templateId)

  if (!template) {
    return (
      <div className="p-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          ← Nazad
        </Button>
        <p className="mt-6 text-center text-[var(--color-text-dim)]">
          Vežba "{templateId}" ne postoji u planu.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col p-4 gap-4 safe-top safe-x pb-24">
      <div>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          ← Nazad
        </Button>
      </div>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">{template.name}</h1>
        {catalog?.name && catalog.name !== template.name && (
          <p className="mt-1 text-sm text-[var(--color-text-dim)]">
            Eng: {catalog.name}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge tone={template.isMain ? 'brand' : 'neutral'}>
            {template.isMain ? 'Glavna' : 'Sekundarna'}
          </Badge>
          <Badge tone="info">{template.category}</Badge>
          {template.aclSafe ? (
            <Badge tone="success">ACL-safe ✓</Badge>
          ) : (
            <Badge tone="danger">ACL-rizik</Badge>
          )}
          {catalog?.level && <Badge tone="neutral">{catalog.level}</Badge>}
          {catalog?.equipment && <Badge tone="neutral">{catalog.equipment}</Badge>}
        </div>
      </header>

      {template.aclNote && (
        <Card className="border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10">
          <p className="text-sm text-[var(--color-text-dim)]">
            <span className="font-semibold text-[var(--color-warning)]">ACL napomena:</span>{' '}
            {template.aclNote}
          </p>
        </Card>
      )}

      <Card>
        <h3 className="font-semibold">Parametri</h3>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
          <span className="text-[var(--color-text-dim)]">Setovi</span>
          <span className="font-medium tabular-nums text-right">{template.baseSets}</span>
          <span className="text-[var(--color-text-dim)]">Reps</span>
          <span className="font-medium tabular-nums text-right">{template.repsRange}</span>
          <span className="text-[var(--color-text-dim)]">Pauza</span>
          <span className="font-medium tabular-nums text-right">{template.restSec}s</span>
        </div>
      </Card>

      {loadState === 'loading' && (
        <Card>
          <p className="text-sm text-[var(--color-text-dim)]">
            Učitavam bazu vežbi iz online kataloga...
          </p>
        </Card>
      )}

      {catalog && catalog.images.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {catalog.images.slice(0, 2).map((src, idx) => (
            <div
              key={src}
              className="aspect-video overflow-hidden rounded-xl bg-[var(--color-surface-2)]"
            >
              <img
                src={src}
                alt={`${template.name} — faza ${idx + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      )}

      {catalog && catalog.instructions.length > 0 && (
        <Card>
          <h3 className="font-semibold">Kako se radi</h3>
          <ol className="mt-2 space-y-2 list-decimal list-inside text-sm text-[var(--color-text-dim)]">
            {catalog.instructions.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {catalog && (catalog.primaryMuscles.length > 0 || catalog.secondaryMuscles.length > 0) && (
        <Card>
          <h3 className="font-semibold">Mišići</h3>
          <div className="mt-2 space-y-2">
            {catalog.primaryMuscles.length > 0 && (
              <div>
                <p className="text-xs text-[var(--color-text-dim)]">Primarno</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {catalog.primaryMuscles.map((m) => (
                    <Badge key={m} tone="brand">
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {catalog.secondaryMuscles.length > 0 && (
              <div>
                <p className="text-xs text-[var(--color-text-dim)]">Sekundarno</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {catalog.secondaryMuscles.map((m) => (
                    <Badge key={m} tone="neutral">
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {!catalog && loadState === 'loaded' && (
        <Card>
          <p className="text-sm text-[var(--color-text-dim)]">
            Detaljna demo baza nema mapping za ovu vežbu. Parametri iznad su tvoji glavni
            orijentir. Možeš potražiti sličnu vežbu u katalogu.
          </p>
          <Link to="/exercise-library" className="mt-3 inline-block">
            <Button variant="secondary" size="sm">
              Otvori katalog
            </Button>
          </Link>
        </Card>
      )}

      {loadState === 'error' && (
        <Card className="border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10">
          <p className="text-sm text-[var(--color-text-dim)]">
            Ne mogu da učitam online bazu vežbi. Proveri konekciju — parametri treninga
            rade i offline.
          </p>
        </Card>
      )}
    </div>
  )
}
