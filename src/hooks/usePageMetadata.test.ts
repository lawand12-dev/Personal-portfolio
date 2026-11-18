import { describe, expect, it } from 'vitest'
import { normalizeCanonicalPath } from './usePageMetadata'

describe('normalizeCanonicalPath', () => {
  it('keeps root and clean paths unchanged', () => {
    expect(normalizeCanonicalPath('/')).toBe('/')
    expect(normalizeCanonicalPath('/work')).toBe('/work')
    expect(normalizeCanonicalPath('/writing/why-smart-ai-models-still-write-like-bots')).toBe(
      '/writing/why-smart-ai-models-still-write-like-bots',
    )
  })

  it('strips trailing slashes on non-root paths', () => {
    expect(normalizeCanonicalPath('/work/')).toBe('/work')
    expect(normalizeCanonicalPath('/about///')).toBe('/about')
  })

  it('normalizes index.html to root', () => {
    expect(normalizeCanonicalPath('/index.html')).toBe('/')
  })
})
