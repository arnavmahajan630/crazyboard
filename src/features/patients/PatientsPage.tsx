import { AlertTriangle, HeartPulse, ShieldAlert, Stethoscope, User } from 'lucide-react'
import type { ComponentType } from 'react'
import { useMemo, useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Panel } from '@/components/ui/Panel'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sparkline } from '@/components/charts/Sparkline'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from '@/components/ui/Table'
import { formatPercent } from '@/lib/format'
import { usePortalStore } from '@/store/portalStore'
import type { PatientRecord, Severity } from '@/types/portal'

const riskBadge: Record<Severity, 'danger' | 'warning' | 'primary' | 'success'> = {
  critical: 'danger',
  high: 'warning',
  medium: 'primary',
  low: 'success'
}

const riskIcon: Record<Severity, ComponentType<{ className?: string }>> = {
  critical: ShieldAlert,
  high: AlertTriangle,
  medium: Stethoscope,
  low: HeartPulse
}

function PatientDetailsDrawer({ patient, onClose }: { patient: PatientRecord; onClose: () => void }) {
  const Icon = riskIcon[patient.risk]
  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-border bg-sidebar p-4 shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-medium">Patient details</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted/50"
        >
          Close
        </button>
      </div>

      <article className="glass-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="text-base font-medium">{patient.name}</p>
            <p className="text-xs text-muted-foreground">
              {patient.department} | Room {patient.room}
            </p>
          </div>
          <Badge variant={riskBadge[patient.risk]}>
            <Icon className="mr-1 inline h-3 w-3" />
            {patient.risk}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          {patient.vitals.map((vital) => (
            <div key={vital.label} className="rounded-md border border-border/70 bg-muted/20 p-2">
              <p className="text-xs text-muted-foreground">{vital.label}</p>
              <p className="font-medium">{vital.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-3">
          <p className="mb-1 text-xs text-muted-foreground">Vitals trend</p>
          <Sparkline data={patient.vitalsTrend} color="#22c55e" />
        </div>

        <div className="mt-3 rounded-md border border-border/70 bg-muted/20 p-2">
          <p className="text-xs text-muted-foreground">Medication adherence</p>
          <p className="text-sm font-medium text-primary">{formatPercent(patient.medicationAdherence)}</p>
        </div>

        <div className="mt-3">
          <p className="mb-2 text-xs uppercase tracking-[0.08em] text-muted-foreground">Recent events</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {patient.recentEvents.map((event) => (
              <li key={event} className="rounded-md border border-border/70 bg-muted/20 p-2">
                {event}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  )
}

export default function PatientsPage() {
  const patients = usePortalStore((state) => state.data.patients)
  const meta = usePortalStore((state) => state.meta.patients)
  const query = usePortalStore((state) => state.patientQuery)
  const setQuery = usePortalStore((state) => state.setPatientQuery)
  const refreshRoute = usePortalStore((state) => state.refreshRoute)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedPatient = useMemo(() => patients?.find((item) => item.id === selectedId), [patients, selectedId])

  if (meta.loading && !patients) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-16" />
        <Skeleton className="h-72" />
      </div>
    )
  }

  if (meta.error) {
    return (
      <EmptyState
        title="Patients unavailable"
        description={meta.error}
        actionLabel="Retry"
        onAction={() => void refreshRoute('patients')}
      />
    )
  }

  if (!patients || patients.length === 0) {
    return (
      <EmptyState
        title="No matching patients"
        description="Adjust filters or search query to load patient records."
        actionLabel="Reset filters"
        onAction={() => setQuery({ status: 'all', risk: 'all', department: 'all', search: '' })}
      />
    )
  }

  const uniqueDepartments = Array.from(new Set(patients.map((item) => item.department))).sort()

  return (
    <div className="space-y-4 pb-6">
      <Panel className="section-animate" interactive>
        <SectionHeader
          title="Patient Roster"
          subtitle="Search, filter, and inspect live patient details"
          updatedAt={meta.updatedAt}
          stale={meta.stale}
          actions={
            <button
              type="button"
              onClick={() => void refreshRoute('patients')}
              className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
            >
              Refresh module
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-4">
          <Select
            label="Status"
            value={query.status}
            onChange={(event) => setQuery({ status: event.target.value as typeof query.status })}
            options={[
              { value: 'all', label: 'All status' },
              { value: 'stable', label: 'Stable' },
              { value: 'watch', label: 'Watch' },
              { value: 'critical', label: 'Critical' },
              { value: 'discharge-ready', label: 'Discharge ready' }
            ]}
          />
          <Select
            label="Risk"
            value={query.risk}
            onChange={(event) => setQuery({ risk: event.target.value as typeof query.risk })}
            options={[
              { value: 'all', label: 'All risk levels' },
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' }
            ]}
          />
          <Select
            label="Department"
            value={query.department}
            onChange={(event) => setQuery({ department: event.target.value })}
            options={[{ value: 'all', label: 'All departments' }, ...uniqueDepartments.map((value) => ({ value, label: value }))]}
          />
        </div>

        <div className="mt-4">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Patient</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Triage Risk</TableHeaderCell>
                <TableHeaderCell>Department</TableHeaderCell>
                <TableHeaderCell>Doctor</TableHeaderCell>
                <TableHeaderCell>Room</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {patients.map((patient) => {
                const Icon = riskIcon[patient.risk]
                return (
                  <TableRow key={patient.id} className="cursor-pointer" onClick={() => setSelectedId(patient.id)}>
                    <TableCell>
                      <div className="inline-flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize text-muted-foreground">{patient.status}</TableCell>
                    <TableCell>
                      <Badge variant={riskBadge[patient.risk]}>
                        <Icon className="mr-1 h-3 w-3" />
                        {patient.risk}
                      </Badge>
                    </TableCell>
                    <TableCell>{patient.department}</TableCell>
                    <TableCell>{patient.attendingDoctor}</TableCell>
                    <TableCell>{patient.room}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Panel>

      {selectedPatient ? <PatientDetailsDrawer patient={selectedPatient} onClose={() => setSelectedId(null)} /> : null}
      {selectedPatient ? (
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          aria-label="Close patient details"
          className="fixed inset-0 z-40 bg-black/40"
        />
      ) : null}
    </div>
  )
}
