import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import PatientsPage from '@/features/patients/PatientsPage'
import { usePortalStore } from '@/store/portalStore'

describe('PatientsPage', () => {
  beforeEach(() => {
    usePortalStore.setState((state) => ({
      ...state,
      data: {
        ...state.data,
        patients: [
          {
            id: 'p-1',
            name: 'Olivia Brooks',
            age: 33,
            gender: 'female',
            status: 'watch',
            risk: 'high',
            department: 'ICU',
            attendingDoctor: 'Dr. Williams',
            room: '102',
            medicationAdherence: 88,
            vitals: [
              { label: 'HR', value: 88 },
              { label: 'SpO2', value: 95 },
              { label: 'Temp', value: 37 },
              { label: 'BP', value: 120 }
            ],
            vitalsTrend: [50, 58, 61, 64, 62, 70],
            recentEvents: ['Vitals synced', 'Medication reviewed']
          }
        ]
      },
      meta: {
        ...state.meta,
        patients: {
          ...state.meta.patients,
          loading: false,
          error: undefined,
          stale: false,
          updatedAt: new Date().toISOString()
        }
      }
    }))
  })

  it('opens patient details drawer on row click', () => {
    render(<PatientsPage />)
    fireEvent.click(screen.getByText('Olivia Brooks'))
    expect(screen.getByText('Patient details')).toBeInTheDocument()
  })
})
