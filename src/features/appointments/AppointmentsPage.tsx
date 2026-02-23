import { AlertCircle, CalendarClock, CheckCircle2, Clock3 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from '@/components/ui/Table'
import { Tabs } from '@/components/ui/Tabs'
import { formatDateTime } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'
import type { AppointmentStatus } from '@/types/portal'

const badgeForStatus: Record<AppointmentStatus, 'neutral' | 'warning' | 'success' | 'danger' | 'primary'> = {
  scheduled: 'primary',
  'in-progress': 'warning',
  completed: 'success',
  delayed: 'danger',
  canceled: 'neutral'
}

export default function AppointmentsPage() {
  const appointments = usePortalStore((state) => state.data.appointments)
  const meta = usePortalStore((state) => state.meta.appointments)
  const query = usePortalStore((state) => state.appointmentQuery)
  const setQuery = usePortalStore((state) => state.setAppointmentQuery)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)

  const [resolvedConflicts, setResolvedConflicts] = useState<Record<string, boolean>>({})
  const [newSlotMessage, setNewSlotMessage] = useState<string | null>(null)
  const previousCount = useRef(appointments?.length ?? 0)

  useEffect(() => {
    const count = appointments?.length ?? 0
    if (count > previousCount.current) {
      setNewSlotMessage('New appointment slots detected in the latest refresh.')
      window.setTimeout(() => setNewSlotMessage(null), 2600)
    }
    previousCount.current = count
  }, [appointments])

  const departments = useMemo(() => Array.from(new Set((appointments ?? []).map((item) => item.department))).sort(), [appointments])
  const doctors = useMemo(() => Array.from(new Set((appointments ?? []).map((item) => item.doctor))).sort(), [appointments])

  if (meta.loading && !appointments) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-16" />
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Appointments unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('appointments')}
      />
    )
  }

  if (!appointments || appointments.length === 0) {
    return (
      <EmptyState
        title="No appointments"
        description="No appointment slots match the selected filters."
        actionLabel="Reset filters"
        onAction={() => setQuery({ view: 'day', doctor: 'all', department: 'all' })}
      />
    )
  }

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Appointments"
          subtitle="Day/week scheduling, conflict detection, and reschedule simulation"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <button
              type="button"
              onClick={() => void refreshRoute('appointments')}
              className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              Refresh module
            </button>
          }
        />

        {newSlotMessage ? (
          <div className="mb-3 rounded-md border border-primary/35 bg-primary/10 px-3 py-2 text-sm text-primary">{newSlotMessage}</div>
        ) : null}

        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Tabs
            ariaLabel="Appointment view"
            value={query.view}
            onValueChange={(value) => setQuery({ view: value })}
            options={[
              { value: 'day', label: 'Day view' },
              { value: 'week', label: 'Week view' }
            ]}
          />
          <Select
            label="Department"
            value={query.department}
            onChange={(event) => setQuery({ department: event.target.value })}
            options={[{ value: 'all', label: 'All departments' }, ...departments.map((value) => ({ value, label: value }))]}
          />
          <Select
            label="Doctor"
            value={query.doctor}
            onChange={(event) => setQuery({ doctor: event.target.value })}
            options={[{ value: 'all', label: 'All doctors' }, ...doctors.map((value) => ({ value, label: value }))]}
          />
        </div>

        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Patient</TableHeaderCell>
              <TableHeaderCell>Doctor</TableHeaderCell>
              <TableHeaderCell>Department</TableHeaderCell>
              <TableHeaderCell>Time</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Conflict</TableHeaderCell>
              <TableHeaderCell>Action</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {appointments.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{entry.patientName}</TableCell>
                <TableCell>{entry.doctor}</TableCell>
                <TableCell>{entry.department}</TableCell>
                <TableCell>
                  <div className="text-xs text-muted-foreground">
                    {formatDateTime(entry.start)} - {formatDateTime(entry.end)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={badgeForStatus[entry.status]}>{entry.status}</Badge>
                </TableCell>
                <TableCell>
                  {entry.conflict && !resolvedConflicts[entry.id] ? (
                    <span className="inline-flex items-center gap-1 text-xs text-danger">
                      <AlertCircle className="h-3.5 w-3.5" /> Conflict
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Clear
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    disabled={!entry.conflict && !resolvedConflicts[entry.id]}
                    onClick={() => setResolvedConflicts((current) => ({ ...current, [entry.id]: true }))}
                    className="inline-flex min-h-11 items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground disabled:opacity-40"
                  >
                    {entry.status === 'delayed' ? <Clock3 className="h-3.5 w-3.5" /> : <CalendarClock className="h-3.5 w-3.5" />}
                    Simulate reschedule
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </div>
  )
}
