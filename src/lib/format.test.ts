import { describe, expect, it } from 'vitest'

import { formatCurrency, formatPercent } from '@/lib/format'

describe('format utilities', () => {
  it('formats percent with one decimal precision', () => {
    expect(formatPercent(12)).toBe('12.0%')
    expect(formatPercent(12.34)).toBe('12.3%')
  })

  it('formats currency for USD', () => {
    expect(formatCurrency(24265)).toBe('$24,265')
  })
})
