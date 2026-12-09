import type { Theme } from './types'

export const themeLocalStorageKey = 'payload-theme'

export const defaultTheme = 'light'

/**
 * The site is designed in light mode only for now. Set to true to follow the visitor's
 * system setting again (the dark tokens in globals.css are still the template's neutral ones).
 */
export const followSystemTheme = false

export const getImplicitPreference = (): Theme | null => {
  if (!followSystemTheme) return null

  const mediaQuery = '(prefers-color-scheme: dark)'
  const mql = window.matchMedia(mediaQuery)
  const hasImplicitPreference = typeof mql.matches === 'boolean'

  if (hasImplicitPreference) {
    return mql.matches ? 'dark' : 'light'
  }

  return null
}
