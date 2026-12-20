import { describe, it, expect } from 'vitest'
import { validateCheckout } from '../validation.js'

describe('validateCheckout', () => {
  it('accepts a complete, valid order', () => {
    expect(validateCheckout({
      name: 'Aisyah',
      mahallah: 'Aminah',
      pickupTime: '12:30',
    })).toEqual({})
  })

  it('reports every missing field', () => {
    const errors = validateCheckout({ name: '', mahallah: '', pickupTime: '' })
    expect(Object.keys(errors)).toEqual(['name', 'mahallah', 'pickupTime'])
  })

  it('rejects a pickup time outside opening hours', () => {
    const errors = validateCheckout({
      name: 'Aisyah',
      mahallah: 'Aminah',
      pickupTime: '23:15',
    })
    expect(errors.pickupTime).toMatch(/between/)
  })

  it('accepts pickup times at the opening-hour limits', () => {
    const values = { name: 'Ali', mahallah: 'Aminah', pickupTime: '07:00' }
    expect(validateCheckout(values)).toEqual({})
    expect(validateCheckout({ ...values, pickupTime: '22:00' })).toEqual({})
  })

  it('rejects pickup times before opening', () => {
    expect(validateCheckout({
      name: 'Ali',
      mahallah: 'Aminah',
      pickupTime: '06:59',
    }).pickupTime).toMatch(/between/)
  })
})
