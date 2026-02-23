import { Menu, RefreshCw, Search, SlidersHorizontal } from 'lucide-react'
import { useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import { usePortalStore } from '@/store/portalStore'

const routeTitle: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/insights': 'Insights',
  '/patients': 'Patients',
  '/appointments': 'Appointments',
  '/resources': 'Resources',
  '/notifications': 'Notifications',
  '/settings': 'Settings'
}

interface HeaderBarProps {
  onMenuClick: () => void
}

export function HeaderBar({ onMenuClick }: HeaderBarProps) {
  const location = useLocation()
  const refreshAll = usePortalStore((state) => state.refreshAll)
  const loading = usePortalStore((state) => Object.values(state.meta).some((item) => item.loading))
  const search = usePortalStore((state) => state.patientQuery.search)
  const setPatientQuery = usePortalStore((state) => state.setPatientQuery)

  return (
    <header className="sticky top-0 z-20 mb-5 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[240px] flex-1 items-center gap-3">
          <IconButton label="Open navigation" onClick={onMenuClick} className="lg:hidden" variant="outline">
            <Menu className="h-5 w-5" />
          </IconButton>
          <div className="w-full max-w-sm">
            <Input
              aria-label="Search patients"
              value={search}
              onChange={(event) => setPatientQuery({ search: event.target.value })}
              placeholder="Search patient or doctor"
              className="pl-9"
            />
            <Search className="pointer-events-none relative -top-[31px] left-3 h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <p className="hidden text-sm text-muted-foreground md:block">{routeTitle[location.pathname] ?? 'Health Portal'}</p>
          <Button variant="outline" onClick={() => void refreshAll()} disabled={loading}>
            <RefreshCw className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} aria-hidden="true" />
            Refresh
          </Button>
          <IconButton label="Portal controls" variant="outline">
            <SlidersHorizontal className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
    </header>
  )
}
