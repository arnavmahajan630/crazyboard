import type { LucideIcon } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'

interface StatCardProps {
  label: string
  value: string
  delta?: string
  positive?: boolean
  icon?: LucideIcon
  badge?: string
  className?: string
}

export function StatCard({ label, value, delta, positive = true, icon: Icon, badge, className }: StatCardProps) {
  return (
    <article className={cn('glass-card p-4 transition-transform duration-200 hover:-translate-y-0.5', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.09em] text-muted-foreground">{label}</p>
        {Icon ? (
          <span className="rounded-md bg-primary/15 p-2 text-primary" aria-hidden="true">
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>

      <p className="font-heading text-2xl font-light text-foreground">{value}</p>

      <div className="mt-3 flex items-center justify-between gap-2">
        {delta ? (
          <span className={cn('text-xs font-medium', positive ? 'text-success' : 'text-danger')}>
            {positive ? '▲' : '▼'} {delta}
          </span>
        ) : (
          <span />
        )}
        {badge ? <Badge variant="primary">{badge}</Badge> : null}
      </div>
    </article>
  )
}
