import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from '@/app/AppShell'
import { PageFallback } from '@/app/PageFallback'
import { usePortalStore } from '@/store/portalStore'

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const InsightsPage = lazy(() => import('@/features/insights/InsightsPage'))
const PatientsPage = lazy(() => import('@/features/patients/PatientsPage'))
const AppointmentsPage = lazy(() => import('@/features/appointments/AppointmentsPage'))
const ResourcesPage = lazy(() => import('@/features/resources/ResourcesPage'))
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))

function RootRedirect() {
  const defaultRoute = usePortalStore((state) => state.preferences.defaultRoute)
  return <Navigate to={`/${defaultRoute}`} replace />
}

export function App() {
  const bootstrap = usePortalStore((state) => state.bootstrap)
  const stopAutoRefresh = usePortalStore((state) => state.stopAutoRefresh)
  const [ready, setReady] = useState(false)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    void bootstrap().finally(() => {
      setReady(true)
    })

    return () => {
      stopAutoRefresh()
    }
  }, [bootstrap, stopAutoRefresh])

  if (!ready) {
    return <PageFallback />
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
