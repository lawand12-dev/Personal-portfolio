import { useEffect } from 'react'

export function normalizeCanonicalPath(pathname: string): string {
  const withoutIndex = pathname.replace(/\/index\.html$/i, '')
  const trimmed = withoutIndex.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

function usePageMetadata(
  title: string,
  description: string,
  robots = 'index,follow',
) {
  useEffect(() => {
    const metadata = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
      ['meta[name="robots"]', robots],
    ] as const

    for (const [selector, content] of metadata) {
      const meta = document.querySelector<HTMLMetaElement>(selector)

      if (!meta) {
        throw new Error(`The required page metadata tag is missing: ${selector}`)
      }

      meta.content = content
    }

    document.title = title

    const currentUrl = `https://lawandsoran.site${normalizeCanonicalPath(window.location.pathname)}`
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) {
      canonical.href = currentUrl
    }

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    if (ogUrl) {
      ogUrl.content = currentUrl
    }
  }, [description, robots, title])
}

export default usePageMetadata
