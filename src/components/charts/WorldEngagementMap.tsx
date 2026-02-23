import { cn } from '@/lib/cn'
import type { MapNode } from '@/types/portal'

interface WorldEngagementMapProps {
  nodes: MapNode[]
  reducedMotion?: boolean
}

export function WorldEngagementMap({ nodes, reducedMotion }: WorldEngagementMapProps) {
  return (
    <div className="relative h-56 w-full overflow-hidden rounded-md border border-border bg-card/70">
      <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Worldwide engagement heat map">
        <rect x="0" y="0" width="100" height="100" fill="transparent" />
        {nodes.map((node) => (
          <circle
            key={node.id}
            cx={node.x}
            cy={node.y}
            r={node.active ? 1.4 : 0.85}
            className={cn(
              node.active ? 'fill-primary/80' : 'fill-foreground/20',
              !reducedMotion && node.active ? 'animate-pulseSoft' : ''
            )}
          />
        ))}
      </svg>
    </div>
  )
}
