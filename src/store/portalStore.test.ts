import { beforeEach, describe, expect, it } from 'vitest'

import { usePortalStore } from '@/store/portalStore'

describe('portal store', () => {
  beforeEach(() => {
    usePortalStore.setState({
      data: {},
      unreadCount: 0,
      liveEvent: undefined,
      preferences: {
        defaultRoute: 'insights',
        refreshMs: 8000,
        animationMode: 'full',
        notificationLevel: 'medium'
      }
    })
  })

  it('updates animation mode immediately', () => {
    usePortalStore.getState().setAnimationMode('reduced')
    expect(usePortalStore.getState().preferences.animationMode).toBe('reduced')
  })

  it('refreshes notifications and computes unread count', async () => {
    await usePortalStore.getState().refreshRoute('notifications')
    expect(Array.isArray(usePortalStore.getState().data.notifications)).toBe(true)
    expect(usePortalStore.getState().unreadCount).toBeGreaterThanOrEqual(0)
  })
})
