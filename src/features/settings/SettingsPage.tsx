import { useEffect, useState } from 'react'

import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { usePortalStore } from '@/store/portalStore'
import type { AnimationMode, PortalRoute, Severity } from '@/types/portal'

const routeOptions: Array<{ value: PortalRoute; label: string }> = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'insights', label: 'Insights' },
  { value: 'patients', label: 'Patients' },
  { value: 'appointments', label: 'Appointments' },
  { value: 'resources', label: 'Resources' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'settings', label: 'Settings' }
]

const notificationOptions: Array<{ value: Severity; label: string }> = [
  { value: 'critical', label: 'Critical only' },
  { value: 'high', label: 'High and above' },
  { value: 'medium', label: 'Medium and above' },
  { value: 'low', label: 'All levels' }
]

const animationOptions: Array<{ value: AnimationMode; label: string }> = [
  { value: 'full', label: 'Full motion' },
  { value: 'reduced', label: 'Reduced motion' },
  { value: 'off', label: 'Motion off' }
]

const densityOptions = [
  { value: 'default', label: 'Default density' },
  { value: 'compact', label: 'Compact density' }
]

export default function SettingsPage() {
  const preferences = usePortalStore((state) => state.preferences)
  const meta = usePortalStore((state) => state.meta.settings)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)
  const setDefaultRoute = usePortalStore((state) => state.setDefaultRoute)
  const setRefreshInterval = usePortalStore((state) => state.setRefreshInterval)
  const setNotificationLevel = usePortalStore((state) => state.setNotificationLevel)
  const setAnimationMode = usePortalStore((state) => state.setAnimationMode)
  const [density, setDensity] = useState<'default' | 'compact'>(() => {
    const fromStorage = window.localStorage.getItem('cureai-display-density')
    if (fromStorage === 'compact') return 'compact'
    return 'default'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-density', density)
    window.localStorage.setItem('cureai-display-density', density)
  }, [density])

  if (meta.loading && !preferences) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Settings unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('settings')}
      />
    )
  }

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Portal Settings"
          subtitle="Preferences persist locally in your browser"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <button
              type="button"
              onClick={() => void refreshRoute('settings')}
              className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              Refresh module
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="Default Landing Tab"
            value={preferences.defaultRoute}
            onChange={(event) => void setDefaultRoute(event.target.value as PortalRoute)}
            options={routeOptions}
          />

          <Select
            label="Refresh Interval"
            value={String(preferences.refreshMs)}
            onChange={(event) => void setRefreshInterval(Number(event.target.value))}
            options={[
              { value: '5000', label: '5 seconds' },
              { value: '8000', label: '8 seconds' },
              { value: '12000', label: '12 seconds' },
              { value: '20000', label: '20 seconds' }
            ]}
          />

          <Select
            label="Notification Verbosity"
            value={preferences.notificationLevel}
            onChange={(event) => void setNotificationLevel(event.target.value as Severity)}
            options={notificationOptions}
          />

          <Select
            label="Animation Preference"
            value={preferences.animationMode}
            onChange={(event) => setAnimationMode(event.target.value as AnimationMode)}
            options={animationOptions}
          />

          <Select
            label="Display Density"
            value={density}
            onChange={(event) => setDensity(event.target.value as 'default' | 'compact')}
            options={densityOptions}
          />
        </div>
      </Panel>
    </div>
  )
}
