import * as React from 'react'

import { cn } from '@/lib/cn'

interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

export function Panel({ className, interactive = false, ...props }: PanelProps) {
  return (
    <section
      className={cn(
        'glass-panel p-4 md:p-5',
        interactive && 'transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0',
        className
      )}
      {...props}
    />
  )
}
