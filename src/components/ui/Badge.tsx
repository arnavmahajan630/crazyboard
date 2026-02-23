import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/cn'

const badgeVariants = cva('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium', {
  variants: {
    variant: {
      neutral: 'border-border text-muted-foreground bg-muted/40',
      primary: 'border-primary/40 text-primary bg-primary/15',
      success: 'border-success/40 text-success bg-success/15',
      danger: 'border-danger/40 text-danger bg-danger/15',
      warning: 'border-orange-400/40 text-orange-300 bg-orange-400/15'
    }
  },
  defaultVariants: {
    variant: 'neutral'
  }
})

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
