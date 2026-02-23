import * as React from 'react'

import { cn } from '@/lib/cn'
import { fromNowShort } from '@/lib/format'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  updatedAt?: string
  stale?: boolean
  actions?: React.ReactNode
  className?: string
}

export function SectionHeader({ title, subtitle, updatedAt, stale, actions, className }: SectionHeaderProps) {
  return (
    <header className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>
      <div>
        <h2 className="module-title">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
        {updatedAt ? (
          <p className={cn('mt-1 text-xs', stale ? 'text-danger' : 'text-muted-foreground')}>
            Last updated {fromNowShort(updatedAt)}
            {stale ? ' (stale)' : ''}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </header>
  )
}
