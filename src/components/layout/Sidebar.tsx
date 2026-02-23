import {
  Bell,
  CalendarDays,
  ClipboardList,
  Gauge,
  HeartPulse,
  LayoutDashboard,
  Settings,
  Users
} from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'

import { cn } from '@/lib/cn'
import type { PortalRoute } from '@/types/portal'

const navItems: Array<{ route: PortalRoute; label: string; icon: ComponentType<{ className?: string }> }> = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'insights', label: 'Insights', icon: Gauge },
  { route: 'patients', label: 'Patients', icon: Users },
  { route: 'appointments', label: 'Appointments', icon: CalendarDays },
  { route: 'resources', label: 'Resources', icon: ClipboardList },
  { route: 'notifications', label: 'Notifications', icon: Bell },
  { route: 'settings', label: 'Settings', icon: Settings }
]

interface SidebarProps {
  unreadCount: number
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ unreadCount, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-72 border-r border-border bg-sidebar px-4 py-6 shadow-xl transition-transform duration-300 lg:static lg:translate-x-0 lg:shadow-none',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="mb-8 flex items-center gap-3 px-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">
            <HeartPulse className="h-5 w-5" />
          </span>
          <div>
            <p className="font-heading text-lg font-semibold text-primary">Cure.AI</p>
            <p className="text-xs text-muted-foreground">Health Portal</p>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.route}
                to={`/${item.route}`}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    'group flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-all duration-200',
                    'hover:bg-muted/60 hover:text-foreground',
                    isActive && 'bg-primary/15 text-primary ring-1 ring-primary/25'
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
                {item.route === 'notifications' && unreadCount > 0 ? (
                  <span className="ml-auto rounded-full border border-primary/40 bg-primary/15 px-2 py-0.5 text-xs text-primary">
                    {unreadCount}
                  </span>
                ) : null}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto px-3 pt-8">
          <div className="glass-card flex items-center gap-3 p-3">
            <div className="h-10 w-10 rounded-full bg-primary/25" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">Dr. Williams</p>
              <p className="text-xs text-muted-foreground">@wil_manipal01</p>
            </div>
          </div>
        </div>
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      ) : null}
    </>
  )
}
