import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { mockApi } from '@/services/mockApi'
import type {
  AnimationMode,
  AppointmentQuery,
  LiveUpdateEvent,
  PortalData,
  PortalRoute,
  RefreshMeta,
  SettingsState,
  Severity
} from '@/types/portal'

const dataRoutes: PortalRoute[] = [
  'dashboard',
  'insights',
  'patients',
  'appointments',
  'resources',
  'notifications'
]

const allRoutes: PortalRoute[] = [...dataRoutes, 'settings']

const routeBaseInterval: Record<PortalRoute, number> = {
  dashboard: 6000,
  insights: 8000,
  patients: 9000,
  appointments: 7000,
  resources: 10000,
  notifications: 5000,
  settings: 20000
}

const defaultPreferences: SettingsState = {
  defaultRoute: 'insights',
  refreshMs: 8000,
  animationMode: 'full',
  notificationLevel: 'medium'
}

const defaultMeta = (interval: number): Record<PortalRoute, RefreshMeta> => {
  const now = new Date(0).toISOString()
  return {
    dashboard: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    insights: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    patients: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    appointments: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    resources: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    notifications: { updatedAt: now, intervalMs: interval, stale: false, loading: false },
    settings: { updatedAt: now, intervalMs: interval, stale: false, loading: false }
  }
}

const severityWeight: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
}

let routeTimers = new Map<PortalRoute, number>()
let staleTimer: number | null = null
let unsubscribeApi: (() => void) | null = null

const ensureApiSubscription = () => {
  if (unsubscribeApi) return
  unsubscribeApi = mockApi.subscribe((event) => {
    const level = usePortalStore.getState().preferences.notificationLevel
    if (severityWeight[event.severity] >= severityWeight[level]) {
      usePortalStore.setState({ liveEvent: event })
    }
    void usePortalStore.getState().refreshRoute('notifications')
  })
}

const clearRealtimeLoops = () => {
  routeTimers.forEach((timerId) => window.clearInterval(timerId))
  routeTimers = new Map<PortalRoute, number>()
  if (staleTimer) {
    window.clearInterval(staleTimer)
    staleTimer = null
  }
}

function routeInterval(route: PortalRoute, refreshMs: number) {
  const scale = refreshMs / 8000
  return Math.max(3500, Math.round(routeBaseInterval[route] * scale))
}

export interface PortalStore {
  data: PortalData
  meta: Record<PortalRoute, RefreshMeta>
  preferences: SettingsState
  patientQuery: {
    search: string
    status: 'all' | 'stable' | 'watch' | 'critical' | 'discharge-ready'
    risk: 'all' | Severity
    department: string | 'all'
  }
  appointmentQuery: {
    view: 'day' | 'week'
    department: string | 'all'
    doctor: string | 'all'
  }
  unreadCount: number
  liveEvent?: LiveUpdateEvent
  bootstrap: () => Promise<void>
  refreshRoute: (route: PortalRoute) => Promise<void>
  refreshAll: () => Promise<void>
  startAutoRefresh: () => void
  stopAutoRefresh: () => void
  acknowledgeLiveEvent: () => void
  setAnimationMode: (mode: AnimationMode) => void
  setRefreshInterval: (ms: number) => Promise<void>
  setNotificationLevel: (severity: Severity) => Promise<void>
  setDefaultRoute: (route: PortalRoute) => Promise<void>
  setPatientQuery: (next: Partial<PortalStore['patientQuery']>) => void
  setAppointmentQuery: (next: Partial<PortalStore['appointmentQuery']>) => void
  markNotificationRead: (id: string, read: boolean) => Promise<void>
  clearReadNotifications: () => Promise<void>
}

const setMetaLoading = (
  set: (partial: Partial<PortalStore> | ((state: PortalStore) => Partial<PortalStore>)) => void,
  route: PortalRoute,
  loading: boolean
) => {
  set((state) => ({
    meta: {
      ...state.meta,
      [route]: {
        ...state.meta[route],
        loading,
        error: loading ? undefined : state.meta[route].error
      }
    }
  }))
}

const setMetaSuccess = (
  set: (partial: Partial<PortalStore> | ((state: PortalStore) => Partial<PortalStore>)) => void,
  route: PortalRoute
) => {
  const updatedAt = new Date().toISOString()
  set((state) => ({
    meta: {
      ...state.meta,
      [route]: {
        ...state.meta[route],
        updatedAt,
        stale: false,
        loading: false,
        error: undefined
      }
    }
  }))
}

const setMetaError = (
  set: (partial: Partial<PortalStore> | ((state: PortalStore) => Partial<PortalStore>)) => void,
  route: PortalRoute,
  error: unknown
) => {
  set((state) => ({
    meta: {
      ...state.meta,
      [route]: {
        ...state.meta[route],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to refresh route data'
      }
    }
  }))
}

export const usePortalStore = create<PortalStore>()(
  persist(
    (set, get) => ({
      data: {},
      meta: defaultMeta(defaultPreferences.refreshMs),
      preferences: defaultPreferences,
      patientQuery: {
        search: '',
        status: 'all',
        risk: 'all',
        department: 'all'
      },
      appointmentQuery: {
        view: 'day',
        department: 'all',
        doctor: 'all'
      },
      unreadCount: 0,
      bootstrap: async () => {
        ensureApiSubscription()

        const remoteSettings = await mockApi.getSettings()
        const merged = {
          ...remoteSettings,
          ...get().preferences
        }

        set({
          preferences: merged,
          meta: defaultMeta(merged.refreshMs)
        })

        await mockApi.updateSettings(merged)
        await get().refreshAll()
        get().startAutoRefresh()
      },
      refreshRoute: async (route) => {
        setMetaLoading(set, route, true)

        try {
          if (route === 'dashboard') {
            const dashboard = await mockApi.getDashboard()
            set((state) => ({ data: { ...state.data, dashboard } }))
          } else if (route === 'insights') {
            const insights = await mockApi.getInsights()
            set((state) => ({ data: { ...state.data, insights } }))
          } else if (route === 'patients') {
            const patients = await mockApi.getPatients(get().patientQuery)
            set((state) => ({ data: { ...state.data, patients } }))
          } else if (route === 'appointments') {
            const appointments = await mockApi.getAppointments(get().appointmentQuery as AppointmentQuery)
            set((state) => ({ data: { ...state.data, appointments } }))
          } else if (route === 'resources') {
            const resources = await mockApi.getResources()
            set((state) => ({ data: { ...state.data, resources } }))
          } else if (route === 'notifications') {
            const notifications = await mockApi.getNotifications()
            const unreadCount = notifications.filter((item) => !item.read).length
            set((state) => ({ data: { ...state.data, notifications }, unreadCount }))
          } else if (route === 'settings') {
            const settings = await mockApi.getSettings()
            set((state) => ({ data: { ...state.data, settings } }))
          }

          setMetaSuccess(set, route)
        } catch (error) {
          setMetaError(set, route, error)
        }
      },
      refreshAll: async () => {
        await Promise.all(dataRoutes.map((route) => get().refreshRoute(route)))
      },
      startAutoRefresh: () => {
        clearRealtimeLoops()

        const preferences = get().preferences

        allRoutes.forEach((route) => {
          const intervalMs = routeInterval(route, preferences.refreshMs)
          set((state) => ({
            meta: {
              ...state.meta,
              [route]: {
                ...state.meta[route],
                intervalMs
              }
            }
          }))

          if (route === 'settings') return
          const timerId = window.setInterval(() => {
            void get().refreshRoute(route)
          }, intervalMs)
          routeTimers.set(route, timerId)
        })

        staleTimer = window.setInterval(() => {
          const now = Date.now()
          const meta = get().meta
          const updates: Partial<Record<PortalRoute, RefreshMeta>> = {}

          allRoutes.forEach((route) => {
            const updatedAtMs = Date.parse(meta[route].updatedAt)
            if (!Number.isFinite(updatedAtMs) || updatedAtMs <= 0) return

            const stale = now - updatedAtMs > meta[route].intervalMs * 2
            if (stale !== meta[route].stale) {
              updates[route] = {
                ...meta[route],
                stale
              }
            }
          })

          if (Object.keys(updates).length > 0) {
            set((state) => ({
              meta: {
                ...state.meta,
                ...updates
              }
            }))
          }
        }, 1000)
      },
      stopAutoRefresh: () => {
        clearRealtimeLoops()
      },
      acknowledgeLiveEvent: () => {
        set({ liveEvent: undefined })
      },
      setAnimationMode: (mode) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            animationMode: mode
          }
        }))
        void mockApi.updateSettings({ animationMode: mode })
      },
      setRefreshInterval: async (ms) => {
        const next = Math.max(3000, ms)
        set((state) => ({
          preferences: {
            ...state.preferences,
            refreshMs: next
          }
        }))
        await mockApi.updateSettings({ refreshMs: next })
        get().startAutoRefresh()
      },
      setNotificationLevel: async (notificationLevel) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            notificationLevel
          }
        }))
        await mockApi.updateSettings({ notificationLevel })
      },
      setDefaultRoute: async (defaultRoute) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            defaultRoute
          }
        }))
        await mockApi.updateSettings({ defaultRoute })
      },
      setPatientQuery: (next) => {
        set((state) => ({
          patientQuery: {
            ...state.patientQuery,
            ...next
          }
        }))
        void get().refreshRoute('patients')
      },
      setAppointmentQuery: (next) => {
        set((state) => ({
          appointmentQuery: {
            ...state.appointmentQuery,
            ...next
          }
        }))
        void get().refreshRoute('appointments')
      },
      markNotificationRead: async (id, read) => {
        await mockApi.markNotificationRead(id, read)
        await get().refreshRoute('notifications')
      },
      clearReadNotifications: async () => {
        await mockApi.clearReadNotifications()
        await get().refreshRoute('notifications')
      }
    }),
    {
      name: 'cureai-portal-prefs',
      partialize: (state) => ({
        preferences: state.preferences,
        patientQuery: state.patientQuery,
        appointmentQuery: state.appointmentQuery
      })
    }
  )
)
