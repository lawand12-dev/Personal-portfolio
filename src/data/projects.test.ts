import { describe, expect, it } from 'vitest'
import { getFeaturedProjects, getProjectById, getProjects } from './projects'

describe('projects data', () => {
  it('lists ToolChain as a featured project with verified links', () => {
    const toolchain = getProjectById('toolchain')
    expect(toolchain).toBeDefined()
    expect(toolchain?.liveUrl).toBe('https://toolchain.run')
    expect(toolchain?.sourceUrl).toContain('github.com/lawand12-dev/ToolChain')
    expect(toolchain?.stats[0]).toEqual({ value: 3226, label: 'verified records' })
  })

  it('returns featured projects only when asked', () => {
    const featured = getFeaturedProjects()
    expect(featured.length).toBeGreaterThan(0)
    expect(featured.every((project) => project.featured)).toBe(true)
    expect(getProjects().length).toBeGreaterThanOrEqual(featured.length)
  })

  it('returns undefined for an unknown project id', () => {
    expect(getProjectById('does-not-exist')).toBeUndefined()
  })
})
