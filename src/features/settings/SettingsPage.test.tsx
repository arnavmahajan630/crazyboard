import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import SettingsPage from '@/features/settings/SettingsPage'
import { usePortalStore } from '@/store/portalStore'

describe('SettingsPage', () => {
  beforeEach(() => {
    usePortalStore.setState((state) => ({
      ...state,
      meta: {
        ...state.meta,
        settings: {
          ...state.meta.settings,
          loading: false,
          error: undefined,
          stale: false,
          updatedAt: new Date().toISOString()
        }
      }
    }))
  })

  it('changes animation preference', () => {
    render(<SettingsPage />)
    const select = screen.getByLabelText('Animation Preference')
    fireEvent.change(select, { target: { value: 'off' } })
    expect(usePortalStore.getState().preferences.animationMode).toBe('off')
  })
})
