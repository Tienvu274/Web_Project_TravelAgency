// Browser tab titles (final check: every tab used to say "Vite App").
import { describe, expect, it } from 'vitest'
import { pageTitle, routes } from '../../src/router/index.js'

describe('pageTitle', () => {
  it('names the page, then the site', () => {
    expect(pageTitle({ meta: { title: 'My bookings' } })).toBe('My bookings · Travel Agency')
    expect(pageTitle({ meta: { title: 'Home' } })).toBe('Travel Agency')
    expect(pageTitle({ meta: {} })).toBe('Travel Agency')
    expect(pageTitle(null)).toBe('Travel Agency')
  })

  it('every page that can be shown has a title (admin pages through their child route)', () => {
    const pages = routes.flatMap((route) => route.children ?? [route])
    const missing = pages.filter((route) => !route.meta?.title).map((route) => route.path)
    expect(missing).toEqual([])
  })
})
