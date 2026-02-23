import { ArrowDown, ArrowUp, Globe, Sparkles } from 'lucide-react'

import { Sparkline } from '@/components/charts/Sparkline'
import { WorldEngagementMap } from '@/components/charts/WorldEngagementMap'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'
import type { Severity } from '@/types/portal'

const severityVariant: Record<Severity, 'danger' | 'warning' | 'primary' | 'success'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'primary',
  low: 'success'
}

const trendColor = ['#ebd186', '#f43f5e', '#22c55e']

export default function InsightsPage() {
  const data = usePortalStore((state) => state.data.insights)
  const meta = usePortalStore((state) => state.meta.insights)
  const animationMode = usePortalStore((state) => state.preferences.animationMode)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)

  if (meta.loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-64" />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Skeleton className="h-72 xl:col-span-8" />
          <Skeleton className="h-72 xl:col-span-4" />
          <Skeleton className="h-72 xl:col-span-8" />
          <Skeleton className="h-72 xl:col-span-4" />
        </div>
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Insights unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('insights')}
      />
    )
  }

  if (!data) {
    return (
      <EmptyState
        title="No insight snapshots"
        description="No insights are loaded yet. Trigger a data refresh for analytics view."
        actionLabel="Load insights"
        onAction={() => void refreshRoute('insights')}
      />
    )
  }

  const gaugePercent = Math.min(100, Math.max(0, data.readmissionRisk.rate))
  const gaugeOffset = 251 - (251 * gaugePercent) / 100

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Operational Risk Overview"
          subtitle="Live utilization trends across critical departments"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <Button variant="outline" size="sm" onClick={() => void refreshRoute('insights')}>
              Refresh module
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
          {data.operationalRisk.map((item, index) => {
            const positive = item.delta.direction === 'up'
            return (
              <article key={item.id} className="glass-card p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium">{item.department}</h3>
                  <Badge variant={severityVariant[item.severity]}>{item.severity}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">Live Utilization</p>
                <div className="mt-1 flex items-end justify-between gap-3">
                  <p className="font-heading text-3xl font-light">{formatPercent(item.utilization)}</p>
                  <p className="text-xs text-primary">Rev {formatCurrency(item.revenue)}</p>
                </div>
                <p className={positive ? 'mt-1 text-xs text-success' : 'mt-1 text-xs text-danger'}>
                  {positive ? <ArrowUp className="mr-1 inline h-3 w-3" /> : <ArrowDown className="mr-1 inline h-3 w-3" />}
                  {item.delta.value}%
                </p>
                <div className="mt-3">
                  <Sparkline data={item.trend} color={trendColor[index] ?? '#ebd186'} />
                </div>
              </article>
            )
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="section-animate xl:col-span-4" interactive>
          <SectionHeader title={data.predictiveSummary.title} subtitle="AI-assisted recommendation stream" />
          <p className="mb-4 text-sm text-muted-foreground">{data.predictiveSummary.message}</p>
          <div className="space-y-2">
            <Button className="w-full">{data.predictiveSummary.primaryCta}</Button>
            <Button variant="outline" className="w-full">
              {data.predictiveSummary.secondaryCta}
            </Button>
          </div>
        </Panel>

        <Panel className="section-animate xl:col-span-8" interactive>
          <SectionHeader title="Worldwide Patient Engagement" subtitle="Regional reach and activity pulse" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <WorldEngagementMap
                nodes={data.worldEngagement.mapNodes}
                reducedMotion={animationMode === 'off' || animationMode === 'reduced'}
              />
            </div>
            <div className="space-y-2 lg:col-span-4">
              <article className="glass-card p-3">
                <p className="text-xs text-muted-foreground">Impressions worldwide</p>
                <p className="font-heading text-2xl font-light">{formatNumber(data.worldEngagement.totalImpressions)}</p>
              </article>
              {data.worldEngagement.countries.map((country) => (
                <article key={country.code} className="glass-card flex items-center justify-between p-2.5 text-sm">
                  <div className="inline-flex items-center gap-2">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{country.country}</span>
                  </div>
                  <span className="text-primary">{formatNumber(country.impressions)}</span>
                </article>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <Panel className="section-animate" interactive>
        <SectionHeader title="Readmission Risk Index" subtitle="Current recurrence exposure and contributing factors" />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="glass-card flex h-full flex-col items-center justify-center p-4">
              <svg viewBox="0 0 200 120" className="w-full max-w-[220px]" role="img" aria-label="Readmission risk gauge">
                <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="hsl(var(--border))" strokeWidth="12" />
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="hsl(var(--success))"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="251"
                  strokeDashoffset={gaugeOffset}
                />
              </svg>
              <p className="font-heading text-3xl font-light text-primary">{data.readmissionRisk.rate}%</p>
              <p className="text-xs text-muted-foreground">Readmission rate</p>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-4">
            {data.readmissionRisk.factors.map((factor) => (
              <article key={factor.label} className="glass-card flex items-center justify-between p-3 text-sm">
                <span>{factor.label}</span>
                <Badge variant={severityVariant[factor.severity]}>{factor.percentage}</Badge>
              </article>
            ))}
          </div>

          <div className="lg:col-span-4">
            <article className="glass-card h-full p-4">
              <h3 className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" /> Smart Insights
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.readmissionRisk.insights.map((item) => (
                  <li key={item} className="rounded-md border border-border/70 bg-muted/20 p-2">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </Panel>
    </div>
  )
}
