import { Activity, AlertTriangle, Bed, UserRoundCheck } from 'lucide-react'

import { ConfidenceTrendChart } from '@/components/charts/ConfidenceTrendChart'
import { EmptyState } from '@/components/ui/EmptyState'
import { Grid } from '@/components/ui/Grid'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { formatNumber, formatPercent } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'

export default function DashboardPage() {
  const data = usePortalStore((state) => state.data.dashboard)
  const meta = usePortalStore((state) => state.meta.dashboard)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)

  if (meta.loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-44" />
        <Grid cols={4}>
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </Grid>
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Dashboard unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('dashboard')}
      />
    )
  }

  if (!data) {
    return (
      <EmptyState
        title="No dashboard data"
        description="No snapshot is available yet. Start a refresh to load executive metrics."
        actionLabel="Load data"
        onAction={() => void refreshRoute('dashboard')}
      />
    )
  }

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Executive Overview"
          subtitle="Hospital throughput and live risk posture"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <button
              type="button"
              onClick={() => void refreshRoute('dashboard')}
              className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              Refresh module
            </button>
          }
        />

        <Grid cols={4}>
          <StatCard
            label="Occupancy"
            value={formatPercent(data.occupancyRate)}
            delta="2.1%"
            positive
            icon={Bed}
            badge="Live"
          />
          <StatCard
            label="Admissions"
            value={formatNumber(data.admissionsToday)}
            delta="1.4%"
            positive
            icon={Activity}
          />
          <StatCard
            label="Discharge Velocity"
            value={formatNumber(data.dischargeVelocity)}
            delta="0.8%"
            positive
            icon={UserRoundCheck}
          />
          <StatCard
            label="Risk Queue"
            value={formatNumber(data.riskQueue)}
            delta="1.1%"
            positive={false}
            icon={AlertTriangle}
            badge="Triage"
          />
        </Grid>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="section-animate xl:col-span-8" interactive>
          <SectionHeader
            title="Forecast and Confidence"
            subtitle="Actual vs forecasted load with confidence band"
            updatedAt={meta.updatedAt}
            stale={meta.stale}
          />
          <ConfidenceTrendChart data={data.trends} />
        </Panel>

        <Panel className="section-animate xl:col-span-4" interactive>
          <SectionHeader title="Today at a Glance" subtitle="Urgent clinical priorities" />
          <ul className="space-y-3">
            {data.urgentCases.map((item) => (
              <li key={item.id} className="glass-card p-3">
                <p className="text-sm font-medium">{item.patientName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.reason}</p>
                <p className="mt-2 text-xs text-primary">ETA: {item.etaMinutes} min</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="section-animate" interactive>
        <SectionHeader title="Upcoming Appointments" subtitle="Next patient touchpoints" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {data.upcomingAppointments.map((slot) => (
            <article key={slot.id} className="glass-card p-3">
              <p className="text-sm font-medium">{slot.patientName}</p>
              <p className="text-xs text-muted-foreground">{slot.department}</p>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span>{slot.doctor}</span>
                <span className="text-primary">{slot.time}</span>
              </div>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  )
}
