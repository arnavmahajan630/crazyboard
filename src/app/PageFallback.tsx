import { Skeleton } from '@/components/ui/Skeleton'

export function PageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-52" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
      <Skeleton className="h-52" />
    </div>
  )
}
