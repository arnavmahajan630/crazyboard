import { BellRing } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { formatDateTime } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'
import type { NotificationCategory } from '@/types/portal'

const categoryBadge: Record<NotificationCategory, 'danger' | 'warning' | 'primary' | 'neutral'> = {
  critical: 'danger',
  warning: 'warning',
  info: 'primary',
  system: 'neutral'
}

type FilterValue = 'all' | NotificationCategory

export default function NotificationsPage() {
  const notifications = usePortalStore((state) => state.data.notifications)
  const meta = usePortalStore((state) => state.meta.notifications)
  const markRead = usePortalStore((state) => state.markNotificationRead)
  const clearRead = usePortalStore((state) => state.clearReadNotifications)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)
  const [filter, setFilter] = useState<FilterValue>('all')

  const items = useMemo(
    () =>
      (notifications ?? []).filter((item) => {
        if (filter === 'all') return true
        return item.category === filter
      }),
    [notifications, filter]
  )

  if (meta.loading && !notifications) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Notifications unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('notifications')}
      />
    )
  }

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Notifications"
          subtitle="Critical, warning, info, and system events"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void clearRead()}
                className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
              >
                Clear read
              </button>
              <button
                type="button"
                onClick={() => void refreshRoute('notifications')}
                className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
              >
                Refresh module
              </button>
            </div>
          }
        />

        <Tabs
          ariaLabel="Notification filters"
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'critical', label: 'Critical' },
            { value: 'warning', label: 'Warning' },
            { value: 'info', label: 'Info' },
            { value: 'system', label: 'System' }
          ]}
        />

        <div className="mt-4 space-y-3">
          {items.length === 0 ? (
            <EmptyState title="No notifications" description="No events match the current filter." />
          ) : (
            items.map((item) => (
              <article key={item.id} className="glass-card p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-sm font-medium">
                    <BellRing className="h-4 w-4 text-primary" />
                    {item.title}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant={categoryBadge[item.category]}>{item.category}</Badge>
                    {!item.read ? <Badge variant="primary">Unread</Badge> : null}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{item.detail}</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">{formatDateTime(item.timestamp)}</p>
                  <button
                    type="button"
                    className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                    onClick={() => void markRead(item.id, !item.read)}
                  >
                    Mark as {item.read ? 'unread' : 'read'}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </Panel>
    </div>
  )
}
