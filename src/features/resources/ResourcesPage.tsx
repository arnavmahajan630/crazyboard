import { FileSpreadsheet, TriangleAlert } from 'lucide-react'

import { Sparkline } from '@/components/charts/Sparkline'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from '@/components/ui/Table'
import { formatNumber, formatPercent } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'
import type { Severity } from '@/types/portal'

const statusBadge: Record<Severity, 'danger' | 'warning' | 'primary' | 'success'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'primary',
  low: 'success'
}

export default function ResourcesPage() {
  const data = usePortalStore((state) => state.data.resources)
  const meta = usePortalStore((state) => state.meta.resources)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)

  if (meta.loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Resources unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('resources')}
      />
    )
  }

  if (!data) {
    return (
      <EmptyState
        title="No resource data"
        description="Resource utilization feed has not loaded yet."
        actionLabel="Load resources"
        onAction={() => void refreshRoute('resources')}
      />
    )
  }

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Resource Utilization"
          subtitle="Beds, equipment, and staffing utilization by department"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <button
              type="button"
              onClick={() => void refreshRoute('resources')}
              className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              Refresh module
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {data.utilization.map((item) => (
            <article key={item.id} className="glass-card p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium">{item.department}</h3>
                <Badge variant={statusBadge[item.status]}>{item.status}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-md border border-border/70 bg-muted/20 p-2">
                  <p className="text-muted-foreground">Beds</p>
                  <p className="font-medium text-foreground">{formatPercent(item.beds)}</p>
                </div>
                <div className="rounded-md border border-border/70 bg-muted/20 p-2">
                  <p className="text-muted-foreground">Equipment</p>
                  <p className="font-medium text-foreground">{formatPercent(item.equipment)}</p>
                </div>
                <div className="rounded-md border border-border/70 bg-muted/20 p-2">
                  <p className="text-muted-foreground">Staff</p>
                  <p className="font-medium text-foreground">{formatPercent(item.staff)}</p>
                </div>
              </div>
              <div className="mt-2">
                <Sparkline data={item.trend} color="#ebd186" />
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="section-animate xl:col-span-5" interactive>
          <SectionHeader title="Bottleneck Insights" subtitle="AI-assisted mitigation guidance" />
          <div className="space-y-3">
            {data.bottlenecks.map((item) => (
              <article key={item.id} className="glass-card p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1 text-sm font-medium">
                    <TriangleAlert className="h-4 w-4 text-primary" />
                    {item.department}
                  </p>
                  <Badge variant={statusBadge[item.severity]}>{item.severity}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{item.issue}</p>
                <p className="mt-1 text-xs text-primary">{item.recommendation}</p>
              </article>
            ))}
          </div>
        </Panel>

        <Panel className="section-animate xl:col-span-7" interactive>
          <SectionHeader
            title="Export-ready Resource Table"
            subtitle="Structured for future CSV export"
            actions={
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-1 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground hover:bg-muted/40"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Export CSV (next phase)
              </button>
            }
          />

          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Department</TableHeaderCell>
                <TableHeaderCell>Metric</TableHeaderCell>
                <TableHeaderCell>Current</TableHeaderCell>
                <TableHeaderCell>Threshold</TableHeaderCell>
                <TableHeaderCell>Delta</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {data.table.map((row, index) => (
                <TableRow key={`${row.department}-${row.metric}-${index}`}>
                  <TableCell>{row.department}</TableCell>
                  <TableCell>{row.metric}</TableCell>
                  <TableCell>{formatNumber(row.current)}</TableCell>
                  <TableCell>{formatNumber(row.threshold)}</TableCell>
                  <TableCell className={row.delta > 0 ? 'text-danger' : 'text-success'}>
                    {row.delta > 0 ? '+' : ''}
                    {row.delta}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </div>
  )
}
