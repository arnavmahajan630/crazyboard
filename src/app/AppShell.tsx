import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'

import { LiveToast } from '@/components/common/LiveToast'
import { HeaderBar } from '@/components/layout/HeaderBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { usePortalStore } from '@/store/portalStore'

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const unreadCount = usePortalStore((state) => state.unreadCount)
  const animationMode = usePortalStore((state) => state.preferences.animationMode)

  useEffect(() => {
    document.documentElement.setAttribute('data-animation', animationMode)
  }, [animationMode])

  return (
    <div className="flex h-full bg-background">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-panel focus:px-3 focus:py-2">
        Skip to content
      </a>

      <Sidebar unreadCount={unreadCount} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-0">
        <HeaderBar onMenuClick={() => setMobileOpen(true)} />
        <main id="main-content" className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 lg:px-6">
          <Outlet />
        </main>
      </div>

      <LiveToast />
    </div>
  )
}
