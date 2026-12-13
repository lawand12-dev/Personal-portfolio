import { useEffect, useRef, useState } from 'react'
import ContributionSkyline from '../../contribution'
import type { ContributionDay } from '../../contribution-utils'

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; data: ContributionDay[] }
  | { status: 'error' }

function isContributionDay(value: unknown): value is ContributionDay {
  return (
    typeof value === 'object' &&
    value !== null &&
    'date' in value &&
    typeof value.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    'count' in value &&
    typeof value.count === 'number' &&
    Number.isSafeInteger(value.count) &&
    value.count >= 0
  )
}

function isContributionResponse(
  value: unknown,
): value is { data: ContributionDay[] } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    Array.isArray(value.data) &&
    value.data.every(isContributionDay)
  )
}

function GitHubContributions() {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const gateRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)

  // Don't compete with first paint: start fetching only near the viewport.
  useEffect(() => {
    const gate = gateRef.current
    if (!gate || started) return
    if (typeof IntersectionObserver === 'undefined') {
      const timeout = window.setTimeout(() => setStarted(true), 0)
      return () => window.clearTimeout(timeout)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px' },
    )
    observer.observe(gate)
    return () => observer.disconnect()
  }, [started])

  useEffect(() => {
    if (!started) return
    const controller = new AbortController()

    async function loadContributions() {
      try {
        const response = await fetch('/api/contributions', {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Contributions request failed with status ${response.status}.`)
        }

        const payload: unknown = await response.json()
        if (!isContributionResponse(payload)) {
          throw new Error('Contributions response has an invalid format.')
        }
        setState({ status: 'success', data: payload.data })
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Could not load GitHub contributions.', error)
        setState({ status: 'error' })
      }
    }

    void loadContributions()
    return () => controller.abort()
  }, [attempt, started])

  if (state.status === 'loading') {
    return (
      <div ref={gateRef}>
        <p aria-busy="true" className="portfolio-body mt-8" role="status">
          Loading contributions…
        </p>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <p className="portfolio-body" role="alert">
          GitHub contributions are temporarily unavailable. Retry loading them or
          view my GitHub profile.
        </p>
        <button
          className="portfolio-action portfolio-action--secondary"
          onClick={() => {
            setState({ status: 'loading' })
            setAttempt((previous) => previous + 1)
          }}
          type="button"
        >
          Retry loading contributions
        </button>
        <a
          className="portfolio-text-link"
          href="https://github.com/lawand12-dev"
          rel="noreferrer"
          target="_blank"
        >
          GitHub profile
        </a>
      </div>
    )
  }

  return (
    <div ref={gateRef}>
      <ContributionSkyline data={state.data} />
    </div>
  )
}

export default GitHubContributions
