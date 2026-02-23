import type {
  AppointmentRecord,
  DashboardSnapshot,
  InsightsSnapshot,
  LiveUpdateEvent,
  NotificationRecord,
  PatientRecord,
  PortalApi,
  PortalRoute,
  ResourceSnapshot,
  SettingsState,
  Severity
} from '@/types/portal'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

const sevOrder: Severity[] = ['critical', 'high', 'medium', 'low']

function seededRandom(seed: number) {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = seededRandom(24022026)

const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]

const nowIso = () => new Date().toISOString()

const departments = ['ICU', 'Emergency', 'Pediatrics', 'Cardiology', 'Neurology', 'Pulmonary']
const doctors = ['Dr. Williams', 'Dr. Shah', 'Dr. Mehta', 'Dr. Carter', 'Dr. Patel', 'Dr. Santos']
const names = [
  'Olivia Brooks',
  'Liam Turner',
  'Emma Carter',
  'Noah Bennett',
  'Ava Morgan',
  'Mason Green',
  'Sophia Diaz',
  'Lucas Ward',
  'Mia Young',
  'Ethan Clark',
  'Isabella Hall',
  'James Price'
]

const state: {
  dashboard: DashboardSnapshot
  insights: InsightsSnapshot
  patients: PatientRecord[]
  appointments: AppointmentRecord[]
  resources: ResourceSnapshot
  notifications: NotificationRecord[]
  settings: SettingsState
} = {
  dashboard: {
    occupancyRate: 88.2,
    admissionsToday: 126,
    dischargeVelocity: 31,
    riskQueue: 14,
    trends: Array.from({ length: 10 }, (_, index) => {
      const baseline = 62 + index * 2 + rand() * 8
      return {
        label: `H${index + 1}`,
        actual: Math.round(baseline),
        forecast: Math.round(baseline + 3 + rand() * 6),
        confidenceLow: Math.round(baseline - 5),
        confidenceHigh: Math.round(baseline + 9)
      }
    }),
    urgentCases: [
      { id: 'u-1', patientName: 'Emma Carter', reason: 'Post-op oxygen dip', severity: 'high', etaMinutes: 8 },
      { id: 'u-2', patientName: 'Liam Turner', reason: 'Blood pressure spike', severity: 'critical', etaMinutes: 3 },
      { id: 'u-3', patientName: 'Mia Young', reason: 'Respiratory instability', severity: 'high', etaMinutes: 11 }
    ],
    upcomingAppointments: [
      {
        id: 'a-up-1',
        patientName: 'Noah Bennett',
        doctor: 'Dr. Williams',
        time: '14:10',
        department: 'Cardiology'
      },
      { id: 'a-up-2', patientName: 'Ava Morgan', doctor: 'Dr. Shah', time: '14:25', department: 'Pediatrics' },
      {
        id: 'a-up-3',
        patientName: 'Lucas Ward',
        doctor: 'Dr. Patel',
        time: '14:40',
        department: 'Pulmonary'
      }
    ]
  },
  insights: {
    operationalRisk: [
      {
        id: 'd-icu',
        department: 'ICU Department',
        utilization: 92.3,
        revenue: 24265,
        delta: { value: 6.9, direction: 'up' },
        trend: [20, 25, 23, 30, 45, 40, 50, 60, 55, 70, 80, 85, 82, 92],
        severity: 'high'
      },
      {
        id: 'd-em',
        department: 'Emergency Ward',
        utilization: 81.6,
        revenue: 1256,
        delta: { value: 2.8, direction: 'down' },
        trend: [85, 80, 75, 82, 70, 65, 50, 40, 45, 30, 20, 15],
        severity: 'medium'
      },
      {
        id: 'd-ped',
        department: 'Pediatrics Dept',
        utilization: 78.6,
        revenue: 13456,
        delta: { value: 4.3, direction: 'up' },
        trend: [40, 45, 42, 50, 55, 52, 60, 65, 62, 70, 72, 78],
        severity: 'low'
      }
    ],
    predictiveSummary: {
      title: 'Predictive Intelligence Center',
      message:
        'Advanced clinical foresight monitors trend anomalies, readmission likelihood, and departmental load stress in near real time.',
      primaryCta: 'Launch Insights',
      secondaryCta: 'Book a Health Review'
    },
    worldEngagement: {
      totalImpressions: 231841,
      countries: [
        { code: 'US', country: 'USA', impressions: 43987 },
        { code: 'CA', country: 'Canada', impressions: 32648 },
        { code: 'BR', country: 'Brazil', impressions: 26563 },
        { code: 'AR', country: 'Argentina', impressions: 21514 }
      ],
      mapNodes: Array.from({ length: 88 }, (_, index) => ({
        id: `node-${index}`,
        country: pick(['USA', 'Canada', 'Brazil', 'Argentina', 'UK', 'India', 'Germany', 'UAE']),
        x: Math.round(rand() * 100),
        y: Math.round(rand() * 100),
        active: rand() > 0.78,
        impressions: 200 + Math.round(rand() * 4200)
      }))
    },
    readmissionRisk: {
      rate: 12,
      trend: [18, 17, 16, 16, 15, 14, 13, 12],
      factors: [
        { label: 'Severe Recurrence Factors', percentage: '> 90%', severity: 'critical' },
        { label: 'High-Risk Contributing Factors', percentage: '60% - 90%', severity: 'high' },
        { label: 'Moderate Post-Discharge Triggers', percentage: '40% - 60%', severity: 'medium' },
        { label: 'Low-Risk Readmission Causes', percentage: '< 40%', severity: 'low' }
      ],
      insights: [
        'Elevated ICU occupancy has exceeded 92%, indicating strain on bed turnover.',
        'Continuous discharge planning and remote follow-up can reduce near-term recurrence risk.'
      ]
    }
  },
  patients: Array.from({ length: 12 }, (_, idx) => {
    const firstVitals = [
      { label: 'HR', value: 62 + Math.round(rand() * 34) },
      { label: 'SpO2', value: 91 + Math.round(rand() * 7) },
      { label: 'Temp', value: 36 + Math.round(rand() * 2) },
      { label: 'BP', value: 105 + Math.round(rand() * 35) }
    ]
    return {
      id: `p-${idx + 1}`,
      name: names[idx],
      age: 22 + Math.round(rand() * 53),
      gender: pick(['female', 'male', 'other'] as const),
      status: pick(['stable', 'watch', 'critical', 'discharge-ready'] as const),
      risk: pick(sevOrder),
      department: pick(departments),
      attendingDoctor: pick(doctors),
      room: `${100 + idx}`,
      medicationAdherence: 65 + Math.round(rand() * 34),
      vitals: firstVitals,
      vitalsTrend: Array.from({ length: 12 }, () => 45 + Math.round(rand() * 45)),
      recentEvents: [
        'Vitals synced to monitoring stream',
        'Medication schedule reviewed',
        'Nurse check-in completed'
      ]
    }
  }),
  appointments: Array.from({ length: 16 }, (_, idx) => {
    const hour = 8 + Math.floor(idx / 2)
    const minute = idx % 2 === 0 ? '00' : '30'
    return {
      id: `ap-${idx + 1}`,
      patientName: names[idx % names.length],
      doctor: doctors[idx % doctors.length],
      department: departments[idx % departments.length],
      start: `2026-02-23T${String(hour).padStart(2, '0')}:${minute}:00.000Z`,
      end: `2026-02-23T${String(hour).padStart(2, '0')}:${idx % 2 === 0 ? '25' : '55'}:00.000Z`,
      status: pick(['scheduled', 'in-progress', 'completed', 'delayed', 'canceled'] as const),
      room: `${200 + idx}`,
      conflict: rand() > 0.9
    }
  }),
  resources: {
    utilization: departments.slice(0, 5).map((department, idx) => ({
      id: `r-${idx + 1}`,
      department,
      beds: 62 + Math.round(rand() * 35),
      equipment: 55 + Math.round(rand() * 40),
      staff: 58 + Math.round(rand() * 30),
      trend: Array.from({ length: 10 }, () => 45 + Math.round(rand() * 45)),
      status: pick(['high', 'medium', 'low'] as Severity[])
    })),
    bottlenecks: [
      {
        id: 'b-1',
        department: 'Emergency',
        issue: 'Triage queue spikes between 19:00-22:00',
        recommendation: 'Pre-stage swing nurses and activate overflow protocol for night peak.',
        severity: 'high'
      },
      {
        id: 'b-2',
        department: 'Pulmonary',
        issue: 'Ventilator utilization above 88% for 4 hours',
        recommendation: 'Shift two backup ventilators and trigger predictive discharge reviews.',
        severity: 'critical'
      }
    ],
    table: departments.slice(0, 5).flatMap((department) => [
      {
        department,
        metric: 'Bed Utilization',
        current: 55 + Math.round(rand() * 35),
        threshold: 85,
        delta: Math.round(-5 + rand() * 12)
      },
      {
        department,
        metric: 'Equipment Load',
        current: 50 + Math.round(rand() * 37),
        threshold: 80,
        delta: Math.round(-6 + rand() * 12)
      }
    ])
  },
  notifications: [
    {
      id: 'n-1',
      title: 'ICU capacity alert',
      detail: 'ICU utilization crossed 92%. Review discharge queue.',
      category: 'critical',
      read: false,
      timestamp: nowIso(),
      route: 'insights'
    },
    {
      id: 'n-2',
      title: 'New patient intake',
      detail: 'Emergency intake volume up 8% over last hour.',
      category: 'warning',
      read: false,
      timestamp: nowIso(),
      route: 'dashboard'
    },
    {
      id: 'n-3',
      title: 'Schedule reconciliation complete',
      detail: 'Appointment conflicts were auto-resolved for Cardiology.',
      category: 'info',
      read: true,
      timestamp: nowIso(),
      route: 'appointments'
    }
  ],
  settings: {
    defaultRoute: 'insights',
    refreshMs: 8000,
    animationMode: 'full',
    notificationLevel: 'medium'
  }
}

const listeners = new Set<(event: LiveUpdateEvent) => void>()

function emitLive(route: PortalRoute, severity: Severity, message: string) {
  const event: LiveUpdateEvent = {
    id: `evt-${Math.floor(rand() * 999999)}`,
    route,
    severity,
    message,
    createdAt: nowIso()
  }
  listeners.forEach((listener) => listener(event))
}

function mutateDashboard() {
  state.dashboard.occupancyRate = clamp(state.dashboard.occupancyRate + (rand() - 0.5) * 2.2, 72, 96)
  state.dashboard.admissionsToday = clamp(state.dashboard.admissionsToday + Math.round((rand() - 0.45) * 6), 80, 220)
  state.dashboard.dischargeVelocity = clamp(state.dashboard.dischargeVelocity + Math.round((rand() - 0.5) * 3), 14, 48)
  state.dashboard.riskQueue = clamp(state.dashboard.riskQueue + Math.round((rand() - 0.45) * 2), 6, 24)

  const lastTrend = state.dashboard.trends[state.dashboard.trends.length - 1]
  const nextBase = clamp(lastTrend.actual + Math.round((rand() - 0.48) * 7), 40, 94)
  state.dashboard.trends = [
    ...state.dashboard.trends.slice(1),
    {
      label: `H${(Date.now() / 1000) % 24}`,
      actual: nextBase,
      forecast: clamp(nextBase + Math.round(rand() * 9), 45, 100),
      confidenceLow: clamp(nextBase - 6, 32, 98),
      confidenceHigh: clamp(nextBase + 8, 36, 100)
    }
  ]

  state.dashboard.urgentCases = state.dashboard.urgentCases.map((item) => ({
    ...item,
    etaMinutes: clamp(item.etaMinutes + Math.round((rand() - 0.55) * 4), 2, 25),
    severity: rand() > 0.92 ? 'critical' : item.severity
  }))
}

function mutateInsights() {
  state.insights.operationalRisk = state.insights.operationalRisk.map((item) => {
    const nextUtil = clamp(item.utilization + (rand() - 0.5) * 2.8, 62, 98)
    const nextRevenue = clamp(item.revenue + Math.round((rand() - 0.4) * 1800), 500, 46000)
    const trendPoint = clamp(item.trend[item.trend.length - 1] + Math.round((rand() - 0.48) * 10), 15, 98)
    const nextTrend = [...item.trend.slice(1), trendPoint]
    return {
      ...item,
      utilization: Number(nextUtil.toFixed(1)),
      revenue: nextRevenue,
      delta: {
        direction: rand() > 0.45 ? 'up' : 'down',
        value: Number((1 + rand() * 8).toFixed(1))
      },
      trend: nextTrend,
      severity: nextUtil > 90 ? 'high' : nextUtil > 82 ? 'medium' : 'low'
    }
  })

  state.insights.worldEngagement.totalImpressions += Math.round(400 + rand() * 900)
  state.insights.worldEngagement.countries = state.insights.worldEngagement.countries.map((entry) => ({
    ...entry,
    impressions: entry.impressions + Math.round(40 + rand() * 120)
  }))

  state.insights.worldEngagement.mapNodes = state.insights.worldEngagement.mapNodes.map((node) => ({
    ...node,
    active: rand() > 0.85,
    impressions: clamp(node.impressions + Math.round((rand() - 0.3) * 260), 100, 9000)
  }))

  state.insights.readmissionRisk.rate = Number(
    clamp(state.insights.readmissionRisk.rate + (rand() - 0.55) * 1.4, 8, 22).toFixed(1)
  )
  state.insights.readmissionRisk.trend = [...state.insights.readmissionRisk.trend.slice(1), state.insights.readmissionRisk.rate]
}

function mutatePatients() {
  state.patients = state.patients.map((patient) => {
    const hr = clamp(patient.vitals[0].value + Math.round((rand() - 0.48) * 6), 50, 125)
    const spo2 = clamp(patient.vitals[1].value + Math.round((rand() - 0.5) * 2), 86, 100)
    const temp = clamp(patient.vitals[2].value + Math.round((rand() - 0.5) * 1), 35, 40)
    const bp = clamp(patient.vitals[3].value + Math.round((rand() - 0.5) * 4), 88, 165)
    const trendPoint = clamp(patient.vitalsTrend[patient.vitalsTrend.length - 1] + Math.round((rand() - 0.48) * 6), 30, 98)

    let risk = patient.risk
    if (spo2 < 90 || hr > 110) {
      risk = 'high'
    }
    if (spo2 < 88 || hr > 118) {
      risk = 'critical'
    }

    return {
      ...patient,
      risk,
      status: rand() > 0.95 ? pick(['stable', 'watch', 'critical', 'discharge-ready'] as const) : patient.status,
      medicationAdherence: clamp(patient.medicationAdherence + Math.round((rand() - 0.5) * 4), 48, 100),
      vitals: [
        { label: 'HR', value: hr },
        { label: 'SpO2', value: spo2 },
        { label: 'Temp', value: temp },
        { label: 'BP', value: bp }
      ],
      vitalsTrend: [...patient.vitalsTrend.slice(1), trendPoint]
    }
  })
}

function mutateAppointments() {
  state.appointments = state.appointments.map((entry) => {
    let status = entry.status
    if (entry.status === 'scheduled' && rand() > 0.83) status = 'in-progress'
    if (entry.status === 'in-progress' && rand() > 0.7) status = 'completed'
    if (rand() > 0.97) status = 'delayed'
    const conflict = rand() > 0.93
    return {
      ...entry,
      status,
      conflict
    }
  })
}

function mutateResources() {
  state.resources.utilization = state.resources.utilization.map((entry) => {
    const beds = clamp(entry.beds + Math.round((rand() - 0.45) * 5), 40, 100)
    const equipment = clamp(entry.equipment + Math.round((rand() - 0.45) * 5), 35, 100)
    const staff = clamp(entry.staff + Math.round((rand() - 0.45) * 4), 35, 100)
    const trendPoint = clamp(entry.trend[entry.trend.length - 1] + Math.round((rand() - 0.5) * 8), 22, 98)
    const avg = (beds + equipment + staff) / 3
    return {
      ...entry,
      beds,
      equipment,
      staff,
      trend: [...entry.trend.slice(1), trendPoint],
      status: avg > 86 ? 'high' : avg > 74 ? 'medium' : 'low'
    }
  })

  state.resources.table = state.resources.table.map((row) => ({
    ...row,
    current: clamp(row.current + Math.round((rand() - 0.45) * 6), 30, 100),
    delta: Math.round((rand() - 0.5) * 12)
  }))
}

function maybeCreateNotification() {
  if (rand() < 0.72) return

  const category = pick(['critical', 'warning', 'info', 'system'] as const)
  const route = pick(['dashboard', 'insights', 'patients', 'appointments', 'resources'] as const)
  const titleMap = {
    critical: 'Critical patient trigger',
    warning: 'Capacity warning',
    info: 'Clinical summary updated',
    system: 'Sync checkpoint complete'
  }

  const detailMap = {
    critical: 'A monitored patient crossed risk threshold. Immediate review advised.',
    warning: 'Department resource utilization moved near alert threshold.',
    info: 'Latest model trend output published for ongoing care plans.',
    system: 'Background refresh cycle completed successfully.'
  }

  const notification: NotificationRecord = {
    id: `n-${Math.floor(rand() * 1000000)}`,
    title: titleMap[category],
    detail: detailMap[category],
    category,
    read: false,
    timestamp: nowIso(),
    route
  }

  state.notifications = [notification, ...state.notifications].slice(0, 42)

  const severity: Severity =
    category === 'critical' ? 'critical' : category === 'warning' ? 'medium' : category === 'info' ? 'low' : 'low'

  emitLive(route, severity, notification.title)
}

function mutateAll() {
  mutateDashboard()
  mutateInsights()
  mutatePatients()
  mutateAppointments()
  mutateResources()
  maybeCreateNotification()
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export const mockApi: PortalApi = {
  async getDashboard() {
    mutateDashboard()
    await wait(90)
    return deepClone(state.dashboard)
  },
  async getInsights() {
    mutateInsights()
    await wait(90)
    return deepClone(state.insights)
  },
  async getPatients(params) {
    mutatePatients()
    await wait(110)

    let result = [...state.patients]
    if (params.search?.trim()) {
      const query = params.search.toLowerCase()
      result = result.filter(
        (patient) =>
          patient.name.toLowerCase().includes(query) ||
          patient.attendingDoctor.toLowerCase().includes(query) ||
          patient.department.toLowerCase().includes(query)
      )
    }
    if (params.status && params.status !== 'all') {
      result = result.filter((patient) => patient.status === params.status)
    }
    if (params.risk && params.risk !== 'all') {
      result = result.filter((patient) => patient.risk === params.risk)
    }
    if (params.department && params.department !== 'all') {
      result = result.filter((patient) => patient.department === params.department)
    }

    return deepClone(result)
  },
  async getAppointments(params) {
    mutateAppointments()
    await wait(100)

    let result = [...state.appointments]
    if (params.department && params.department !== 'all') {
      result = result.filter((entry) => entry.department === params.department)
    }
    if (params.doctor && params.doctor !== 'all') {
      result = result.filter((entry) => entry.doctor === params.doctor)
    }

    return deepClone(result)
  },
  async getResources() {
    mutateResources()
    await wait(90)
    return deepClone(state.resources)
  },
  async getNotifications() {
    maybeCreateNotification()
    await wait(75)
    return deepClone(state.notifications)
  },
  async getSettings() {
    await wait(10)
    return deepClone(state.settings)
  },
  async updateSettings(next) {
    state.settings = {
      ...state.settings,
      ...next
    }
    await wait(40)
    return deepClone(state.settings)
  },
  async markNotificationRead(id, read) {
    state.notifications = state.notifications.map((item) => (item.id === id ? { ...item, read } : item))
    await wait(20)
  },
  async clearReadNotifications() {
    state.notifications = state.notifications.filter((item) => !item.read)
    await wait(30)
  },
  async refreshAll() {
    mutateAll()
    await wait(120)
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
}
