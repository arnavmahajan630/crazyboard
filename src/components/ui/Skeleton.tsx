import { cn } from '@/lib/cn'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('h-4 w-full animate-pulse rounded bg-muted/60 motion-reduce:animate-none', className)} />
}
