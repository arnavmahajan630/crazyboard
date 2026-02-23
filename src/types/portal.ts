export type PortalRoute =
  | 'dashboard'
  | 'insights'
  | 'patients'
  | 'appointments'
  | 'resources'
  | 'notifications'
  | 'settings'

export type Severity = 'critical' | 'high' | 'medium' | 'low'

export type AppointmentStatus =
  | 'scheduled'
  | 'in-progress'
  | 'completed'
  | 'delayed'
  | 'canceled'

export type AnimationMode = 'full' | 'reduced' | 'off'

export interface RefreshMeta {
  updatedAt: string
  intervalMs: number
  stale: boolean
  loading: boolean
  error?: string
}

export interface MetricPoint {
  timestamp: string
  value: number
}

export interface TrendDelta {
  value: number
  direction: 'up' | 'down'
}

export interface DepartmentKpi {
  id: string
  department: string
  utilization: number
  revenue: number
  delta: TrendDelta
  trend: number[]
  severity: Severity
}

export interface DashboardSnapshot {
  occupancyRate: number
  admissionsToday: number
  dischargeVelocity: number
  riskQueue: number
  trends: Array<{
    label: string
    actual: number
    forecast: number
    confidenceLow: number
    confidenceHigh: number
  }>
  urgentCases: Array<{
    id: string
    patientName: string
    reason: string
    severity: Severity
    etaMinutes: number
  }>
  upcomingAppointments: Array<{
    id: string
    patientName: string
    doctor: string
    time: string
    department: string
  }>
}

export interface MapNode {
  id: string
  country: string
  x: number
  y: number
  active: boolean
  impressions: number
}

export interface InsightsSnapshot {
  operationalRisk: DepartmentKpi[]
  predictiveSummary: {
    title: string
    message: string
    primaryCta: string
    secondaryCta: string
  }
  worldEngagement: {
    totalImpressions: number
    countries: Array<{
      code: string
      country: string
      impressions: number
    }>
    mapNodes: MapNode[]
  }
  readmissionRisk: {
    rate: number
    trend: number[]
    factors: Array<{
      label: string
      percentage: string
      severity: Severity
    }>
    insights: string[]
  }
}

export type PatientStatus = 'stable' | 'watch' | 'critical' | 'discharge-ready'

export interface PatientRecord {
  id: string
  name: string
  age: number
  gender: 'female' | 'male' | 'other'
  status: PatientStatus
  risk: Severity
  department: string
  attendingDoctor: string
  room: string
  medicationAdherence: number
  vitals: Array<{
    label: string
    value: number
  }>
  vitalsTrend: number[]
  recentEvents: string[]
}

export interface PatientQuery {
  search?: string
  status?: PatientStatus | 'all'
  risk?: Severity | 'all'
  department?: string | 'all'
}

export interface AppointmentRecord {
  id: string
  patientName: string
  doctor: string
  department: string
  start: string
  end: string
  status: AppointmentStatus
  room: string
  conflict: boolean
}

export interface AppointmentQuery {
  view?: 'day' | 'week'
  department?: string | 'all'
  doctor?: string | 'all'
}

export interface ResourceSnapshot {
  utilization: Array<{
    id: string
    department: string
    beds: number
    equipment: number
    staff: number
    trend: number[]
    status: Severity
  }>
  bottlenecks: Array<{
    id: string
    department: string
    issue: string
    recommendation: string
    severity: Severity
  }>
  table: Array<{
    department: string
    metric: string
    current: number
    threshold: number
    delta: number
  }>
}

export type NotificationCategory = 'critical' | 'warning' | 'info' | 'system'

export interface NotificationRecord {
  id: string
  title: string
  detail: string
  category: NotificationCategory
  read: boolean
  timestamp: string
  route: PortalRoute
}

export interface SettingsState {
  defaultRoute: PortalRoute
  refreshMs: number
  animationMode: AnimationMode
  notificationLevel: Severity
}

export interface LiveUpdateEvent {
  id: string
  route: PortalRoute
  severity: Severity
  message: string
  createdAt: string
}

export interface PortalData {
  dashboard?: DashboardSnapshot
  insights?: InsightsSnapshot
  patients?: PatientRecord[]
  appointments?: AppointmentRecord[]
  resources?: ResourceSnapshot
  notifications?: NotificationRecord[]
  settings?: SettingsState
}

export interface PortalApi {
  getDashboard(): Promise<DashboardSnapshot>
  getInsights(): Promise<InsightsSnapshot>
  getPatients(params: PatientQuery): Promise<PatientRecord[]>
  getAppointments(params: AppointmentQuery): Promise<AppointmentRecord[]>
  getResources(): Promise<ResourceSnapshot>
  getNotifications(): Promise<NotificationRecord[]>
  getSettings(): Promise<SettingsState>
  updateSettings(next: Partial<SettingsState>): Promise<SettingsState>
  refreshAll(): Promise<void>
  markNotificationRead(id: string, read: boolean): Promise<void>
  clearReadNotifications(): Promise<void>
  subscribe(listener: (event: LiveUpdateEvent) => void): () => void
}
