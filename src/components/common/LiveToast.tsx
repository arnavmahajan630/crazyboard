import { BellRing, X } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { usePortalStore } from '@/store/portalStore'

export function LiveToast() {
  const liveEvent = usePortalStore((state) => state.liveEvent)
  const acknowledge = usePortalStore((state) => state.acknowledgeLiveEvent)

  if (!liveEvent) return null

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 max-w-sm">
      <div
        className={cn(
          'pointer-events-auto rounded-md border bg-panel/95 p-3 shadow-glass backdrop-blur',
          liveEvent.severity === 'critical' ? 'border-danger/60' : 'border-primary/45'
        )}
        role="status"
        aria-live="polite"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <BellRing className="h-4 w-4 text-primary" />
            Live update
          </span>
          <Button variant="ghost" size="icon" onClick={acknowledge} className="h-8 w-8">
            <X className="h-4 w-4" />
            <span className="sr-only">Dismiss notification</span>
          </Button>
        </div>
        <p className="text-sm text-foreground">{liveEvent.message}</p>
      </div>
    </div>
  )
}
